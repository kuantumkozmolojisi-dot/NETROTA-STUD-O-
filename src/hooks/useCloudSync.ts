import { useCallback, useEffect, useRef, useState } from 'react';
import type { Dispatch, SetStateAction } from 'react';
import type { User } from '@supabase/supabase-js';
import type { AppState } from '../types';
import { DEFAULT_APP_STATE, saveAppState } from '../data/seed';
import { mergeAppStates, normalizeAppState } from '../data/state';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { getLastAcknowledgedVersion, readCloudHistory, readCloudSnapshot, restoreCloudVersion, syncCloudSnapshot } from '../lib/cloudSyncProtocol';

const PENDING_SYNC_PREFIX = 'netrota_studio_pending_sync_v1:';

function pendingKey(userId: string): string {
  return PENDING_SYNC_PREFIX + userId;
}

function readPendingState(userId: string): AppState | null {
  try {
    const raw = window.localStorage.getItem(pendingKey(userId));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { state?: unknown };
    return normalizeAppState(parsed.state);
  } catch {
    return null;
  }
}

function savePendingState(userId: string, snapshot: AppState): void {
  try {
    window.localStorage.setItem(
      pendingKey(userId),
      JSON.stringify({ state: snapshot, queuedAt: new Date().toISOString() }),
    );
  } catch {
    // A cloud write is still attempted even when browser storage is unavailable.
  }
}

function clearPendingStateIfUnchanged(userId: string, snapshot: AppState): void {
  try {
    const key = pendingKey(userId);
    const raw = window.localStorage.getItem(key);
    if (!raw) return;
    const parsed = JSON.parse(raw) as { state?: unknown };
    if (JSON.stringify(parsed.state) === JSON.stringify(snapshot)) {
      window.localStorage.removeItem(key);
    }
  } catch {
    // Keep an unreadable recovery copy rather than deleting it.
  }
}

export function useCloudSync(state: AppState, setState: Dispatch<SetStateAction<AppState>>) {
  const [user, setUser] = useState<User | null>(null);
  const [hydratedUserId, setHydratedUserId] = useState<string | null>(null);
  const [writableUserId, setWritableUserId] = useState<string | null>(null);
  const [authReady, setAuthReady] = useState(!isSupabaseConfigured);
  const [busy, setBusy] = useState(false);
  const [passwordRecovery, setPasswordRecovery] = useState(false);
  const [networkTick, setNetworkTick] = useState(0);
  const [status, setStatus] = useState(
    isSupabaseConfigured
      ? 'Yerel kayıt etkin. Bulut yedeği için hesabınıza giriş yapın.'
      : 'Supabase ayarı bulunamadı; yalnızca bu cihazda kayıt yapılır.',
  );

  const stateRef = useRef(state);
  const guestStateRef = useRef(state);
  const activeUserIdRef = useRef<string | null>(null);
  const userRef = useRef<User | null>(user);
  const skipNextUploadRef = useRef<string | null>(null);
  stateRef.current = state;
  userRef.current = user;

  const uploadSnapshot = useCallback(async (userId: string, snapshot: AppState) => {
    if (!supabase) throw new Error('Supabase yapılandırılmamış.');
    savePendingState(userId, snapshot);
    const synced = await syncCloudSnapshot(userId, snapshot);
    clearPendingStateIfUnchanged(userId, snapshot);
    return synced;
  }, []);

  // Authentication is resolved before any account snapshot is allowed to write.
  useEffect(() => {
    if (!supabase) {
      setAuthReady(true);
      return;
    }

    let active = true;
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (!active) return;
      const nextUser = session?.user ?? null;
      const nextUserId = nextUser?.id ?? null;
      const previousUserId = activeUserIdRef.current;

      if (event === 'PASSWORD_RECOVERY') setPasswordRecovery(true);
      if (event === 'SIGNED_IN') setPasswordRecovery(false);

      if (nextUserId !== previousUserId) {
        activeUserIdRef.current = nextUserId;
        setHydratedUserId(null);
        setWritableUserId(null);
        if (previousUserId && nextUserId) {
          // Do not carry one account's data into another account on a shared device.
          setState(guestStateRef.current);
          saveAppState(guestStateRef.current);
        }
        if (nextUser) setStatus('Hesap bulundu; bulut verileri güvenli biçimde yükleniyor.');
      }

      if (!nextUser && previousUserId && event === 'SIGNED_OUT') {
        setState(guestStateRef.current);
        saveAppState(guestStateRef.current);
        setStatus('Oturum kapatıldı. Bu cihazdaki misafir verileri korundu.');
      }
      setUser(nextUser);
    });

    void supabase.auth.getSession()
      .then(({ data, error }) => {
        if (!active) return;
        if (error) setStatus('Oturum kontrol edilemedi: ' + error.message);
        const currentUser = data.session?.user ?? null;
        activeUserIdRef.current = currentUser?.id ?? null;
        setUser(currentUser);
        setAuthReady(true);
      })
      .catch((error: unknown) => {
        if (!active) return;
        setStatus('Oturum kontrol edilemedi: ' + (error instanceof Error ? error.message : 'Bilinmeyen hata'));
        setAuthReady(true);
      });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [setState]);

  // Read/validate the remote record before enabling writes. Invalid cloud data is
  // deliberately not overwritten automatically; the student can export locally.
  useEffect(() => {
    if (!supabase || !authReady || !user || hydratedUserId === user.id) return;

    let active = true;
    setStatus('Hesap verileri yükleniyor; yerel ilerlemeniz korunuyor.');

    void (async () => {
      const remoteSnapshot = await readCloudSnapshot(user.id);
      if (!active) return;

      const pending = readPendingState(user.id);
      const hasRemoteState = remoteSnapshot !== null;
      const remoteState = remoteSnapshot?.state ?? null;

      const nextState = remoteState
        ? (pending ? mergeAppStates(remoteState, pending) : remoteState)
        : mergeAppStates(guestStateRef.current, pending ?? DEFAULT_APP_STATE);

      if (!active) return;
      // The explicit hydration write below owns this snapshot; suppress the
      // state effect's duplicate write for the same render.
      skipNextUploadRef.current = JSON.stringify(nextState);
      setState(nextState);
      setHydratedUserId(user.id);
      setWritableUserId(user.id);

      try {
        const synced = await uploadSnapshot(user.id, nextState);
        if (active) {
          const current = stateRef.current;
          const merged = JSON.stringify(current) === JSON.stringify(nextState)
            ? synced.state
            : mergeAppStates(synced.state, current);
          if (JSON.stringify(current) !== JSON.stringify(merged)) {
            skipNextUploadRef.current = JSON.stringify(merged);
            setState(merged);
          }
          setStatus('Hesap verileri eşitlendi; yerel ve bulut kayıtları güvence altında.');
        }
      } catch (uploadError) {
        skipNextUploadRef.current = null;
        setNetworkTick((value) => value + 1);
        if (active) {
          setStatus('Veriler birleştirildi ve cihazda sıraya alındı. İnternet geldiğinde yeniden eşitlenecek: ' +
            (uploadError instanceof Error ? uploadError.message : 'Bağlantı hatası'));
        }
      }
    })().catch((error: unknown) => {
      if (!active) return;
      setStatus('Bulut verisi yüklenemedi; cihazdaki verileriniz korundu. Bağlantı gelince yeniden denenir: ' +
        (error instanceof Error ? error.message : 'Bilinmeyen hata'));
    });

    return () => { active = false; };
  }, [authReady, user?.id, hydratedUserId, networkTick, setState, uploadSnapshot]);

  // Guest data remains in the local slot. Signed-in data is stored in an account-
  // scoped pending queue until the server confirms the write.
  useEffect(() => {
    if (!user || hydratedUserId !== user.id || writableUserId !== user.id) {
      guestStateRef.current = state;
      saveAppState(state);
      return;
    }

    const snapshot = state;
    if (skipNextUploadRef.current === JSON.stringify(snapshot)) {
      skipNextUploadRef.current = null;
      saveAppState(snapshot);
      return;
    }
    savePendingState(user.id, snapshot);
    const timer = window.setTimeout(() => {
      void uploadSnapshot(user.id, snapshot)
        .then((synced) => {
          const current = stateRef.current;
          const next = JSON.stringify(current) === JSON.stringify(snapshot)
            ? synced.state
            : mergeAppStates(synced.state, current);
          if (JSON.stringify(current) !== JSON.stringify(next)) {
            skipNextUploadRef.current = JSON.stringify(next);
            setState(next);
          }
          setStatus('Değişiklikler hesabınıza kaydedildi.');
        })
        .catch((error: unknown) => {
          setStatus('Bulut eşitlemesi beklemede; değişiklikler bu cihazda sıraya alındı. ' +
            (error instanceof Error ? error.message : 'Bağlantı hatası'));
        });
    }, 900);

    return () => window.clearTimeout(timer);
  }, [state, user?.id, hydratedUserId, writableUserId, networkTick, uploadSnapshot]);

  useEffect(() => {
    const retryWhenOnline = () => setNetworkTick((value) => value + 1);
    window.addEventListener('online', retryWhenOnline);
    return () => window.removeEventListener('online', retryWhenOnline);
  }, []);

  // Realtime invalidations keep open devices close to the newest account version.
  // Fetch the canonical row instead of trusting an out-of-order websocket payload.
  useEffect(() => {
    if (!supabase || !user?.id || hydratedUserId !== user.id) return;
    let active = true;
    const channel = supabase
      .channel('netrota-sync-' + user.id)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'netrota_studio_state', filter: 'user_id=eq.' + user.id },
        () => {
          void readCloudSnapshot(user.id).then(async (cloud) => {
            if (!active || !cloud) return;
            const localSnapshot = stateRef.current;
            if (JSON.stringify(localSnapshot) === JSON.stringify(cloud.state)) return;
            // If the cloud has advanced beyond this device's acknowledged base,
            // submit the untouched local branch so the database archives both sides.
            // If versions match, the local snapshot is based on the current cloud version.
            const acknowledged = getLastAcknowledgedVersion(user.id);
            const branchToSubmit = acknowledged !== null && acknowledged >= cloud.version
              ? mergeAppStates(localSnapshot, cloud.state)
              : localSnapshot;
            const reconciled = await syncCloudSnapshot(user.id, branchToSubmit);
            if (!active) return;
            clearPendingStateIfUnchanged(user.id, localSnapshot);
            if (JSON.stringify(stateRef.current) !== JSON.stringify(reconciled.state)) {
              skipNextUploadRef.current = JSON.stringify(reconciled.state);
              setState(reconciled.state);
            }
            setStatus('Diğer cihazdaki değişiklikler çakışma denetimiyle birleştirildi; geçmiş korunuyor.');
          }).catch((error: unknown) => {
            if (active) setStatus('Canlı eşitleme geçici olarak beklemede; cihazdaki veriler korundu. ' +
              (error instanceof Error ? error.message : 'Bağlantı hatası'));
          });
        },
      )
      .subscribe();
    return () => {
      active = false;
      void supabase?.removeChannel(channel);
    };
  }, [user?.id, hydratedUserId, setState]);

  const signIn = useCallback(async (email: string, password: string) => {
    if (!supabase) throw new Error('Supabase yapılandırılmamış.');
    setBusy(true);
    try {
      const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
      if (error) throw error;
    } finally {
      setBusy(false);
    }
  }, []);

  const signUp = useCallback(async (email: string, password: string) => {
    if (!supabase) throw new Error('Supabase yapılandırılmamış.');
    setBusy(true);
    try {
      const { error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: { emailRedirectTo: window.location.origin + window.location.pathname },
      });
      if (error) throw error;
      setStatus('Hesap oluşturma isteği alındı. E-posta doğrulaması isteniyorsa gelen kutunuzu kontrol edin.');
    } finally {
      setBusy(false);
    }
  }, []);

  const resetPassword = useCallback(async (email: string) => {
    if (!supabase) throw new Error('Supabase yapılandırılmamış.');
    if (!email.trim()) throw new Error('Parola sıfırlama bağlantısı için e-posta adresinizi girin.');
    setBusy(true);
    try {
      const redirectTo = window.location.origin + window.location.pathname;
      const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo });
      if (error) throw error;
      setStatus('Parola yenileme bağlantısı e-posta adresinize gönderildiyse gelen kutunuzu kontrol edin.');
    } finally {
      setBusy(false);
    }
  }, []);

  const updatePassword = useCallback(async (password: string) => {
    if (!supabase) throw new Error('Supabase yapılandırılmamış.');
    setBusy(true);
    try {
      const { error } = await supabase.auth.updateUser({ password });
      if (error) throw error;
      setPasswordRecovery(false);
      setStatus('Parolanız güvenli biçimde güncellendi.');
    } finally {
      setBusy(false);
    }
  }, []);

  const signOut = useCallback(async () => {
    if (!supabase) return;
    setBusy(true);
    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      activeUserIdRef.current = null;
      setHydratedUserId(null);
      setWritableUserId(null);
      setUser(null);
      setState(guestStateRef.current);
      saveAppState(guestStateRef.current);
      setPasswordRecovery(false);
      setStatus('Oturum kapatıldı. Bu cihazdaki misafir verileri korundu.');
    } finally {
      setBusy(false);
    }
  }, [setState]);

  const syncNow = useCallback(async () => {
    const currentUser = userRef.current;
    if (!currentUser || hydratedUserId !== currentUser.id || writableUserId !== currentUser.id) {
      throw new Error('Bulut hesabı henüz güvenli eşitlemeye hazır değil.');
    }
    setBusy(true);
    try {
      const snapshot = stateRef.current;
      const synced = await uploadSnapshot(currentUser.id, snapshot);
      const current = stateRef.current;
      const merged = JSON.stringify(current) === JSON.stringify(snapshot)
        ? synced.state
        : mergeAppStates(synced.state, current);
      if (JSON.stringify(current) !== JSON.stringify(merged)) {
        skipNextUploadRef.current = JSON.stringify(merged);
        setState(merged);
      }
      setStatus('Bulut yedeği şimdi güncellendi.');
    } finally {
      setBusy(false);
    }
  }, [hydratedUserId, writableUserId, uploadSnapshot]);

  const getSyncHistory = useCallback(async () => {
    const currentUser = userRef.current;
    if (!currentUser) throw new Error('Senkronizasyon geçmişi için giriş yapmalısınız.');
    return readCloudHistory(currentUser.id);
  }, []);

  const restoreSyncVersion = useCallback(async (version: number) => {
    const currentUser = userRef.current;
    if (!currentUser || hydratedUserId !== currentUser.id || writableUserId !== currentUser.id) {
      throw new Error('Bulut hesabı henüz güvenli geri yüklemeye hazır değil.');
    }
    setBusy(true);
    try {
      const restored = await restoreCloudVersion(currentUser.id, version);
      savePendingState(currentUser.id, restored.state);
      clearPendingStateIfUnchanged(currentUser.id, restored.state);
      skipNextUploadRef.current = JSON.stringify(restored.state);
      setState(restored.state);
      saveAppState(restored.state);
      setStatus('Geçmiş sürüm yeni bir bulut sürümü olarak geri yüklendi.');
    } finally {
      setBusy(false);
    }
  }, [hydratedUserId, writableUserId, setState]);

  return {
    configured: isSupabaseConfigured,
    user,
    status,
    busy,
    passwordRecovery,
    signIn,
    signUp,
    resetPassword,
    updatePassword,
    signOut,
    syncNow,
    getSyncHistory,
    restoreSyncVersion,
  };
}
