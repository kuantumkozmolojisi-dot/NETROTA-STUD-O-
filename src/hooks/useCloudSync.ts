import { useCallback, useEffect, useRef, useState } from 'react';
import type { Dispatch, SetStateAction } from 'react';
import type { User } from '@supabase/supabase-js';
import type { AppState } from '../types';
import { DEFAULT_APP_STATE, saveAppState } from '../data/seed';
import { isAppState, mergeAppStates } from '../data/state';
import { isSupabaseConfigured, supabase } from '../lib/supabase';

const PENDING_SYNC_PREFIX = 'netrota_studio_pending_sync_v1:';

function pendingKey(userId: string): string {
  return `${PENDING_SYNC_PREFIX}${userId}`;
}

function readPendingState(userId: string): AppState | null {
  try {
    const raw = window.localStorage.getItem(pendingKey(userId));
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || !('state' in parsed)) return null;
    return isAppState(parsed.state) ? parsed.state : null;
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
    // The cloud remains the source of truth when browser storage is unavailable.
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
    // Keep the queued data rather than risk deleting an unreadable recovery copy.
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
  stateRef.current = state;
  userRef.current = user;

  const uploadSnapshot = useCallback(async (userId: string, snapshot: AppState) => {
    if (!supabase) throw new Error('Supabase yapılandırılmamış.');
    savePendingState(userId, snapshot);
    const { error } = await supabase.from('netrota_studio_state').upsert(
      { user_id: userId, app_state: snapshot, updated_at: new Date().toISOString() },
      { onConflict: 'user_id' },
    );
    if (error) throw error;
    clearPendingStateIfUnchanged(userId, snapshot);
  }, []);

  useEffect(() => {
    if (!supabase) return;
    let active = true;

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (!active) return;
      const nextUser = session?.user ?? null;
      if (event === 'PASSWORD_RECOVERY') setPasswordRecovery(true);
      if (event === 'SIGNED_IN') setPasswordRecovery(false);
      const nextUserId = nextUser?.id ?? null;
      const previousUserId = activeUserIdRef.current;

      if (nextUserId !== previousUserId) {
        activeUserIdRef.current = nextUserId;
        setHydratedUserId(null);
        setWritableUserId(null);
        if (previousUserId && nextUserId) {
          // Switching accounts must never carry the previous account's cloud data over.
          setState(guestStateRef.current);
          saveAppState(guestStateRef.current);
        }
      }

      if (nextUser && nextUserId !== previousUserId) {
        setStatus('Hesap bulundu; bulut verileri güvenli biçimde birleştiriliyor.');
      }

      // Never replace the device's guest data with a signed-in account's data on logout.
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

  useEffect(() => {
    if (!supabase || !authReady || !user) return;
    if (hydratedUserId === user.id) return;

    let active = true;
    setStatus('Hesap verileri yükleniyor; yerel ilerlemeniz korunuyor.');

    void (async () => {
      const { data, error } = await supabase
        .from('netrota_studio_state')
        .select('app_state')
        .eq('user_id', user.id)
        .maybeSingle();

      if (error) throw error;
      if (!active) return;

      const pending = readPendingState(user.id);
      let nextState: AppState;

      if (data?.app_state !== undefined && data?.app_state !== null) {
        if (!isAppState(data.app_state)) {
          // Do not overwrite a malformed remote record automatically.
          setHydratedUserId(user.id);
          setStatus('Bulut kaydı doğrulanamadı. Üzerine yazılmadı; verileri dışa aktarıp destek için saklayın.');
          return;
        }
        nextState = pending ? mergeAppStates(data.app_state, pending) : data.app_state;
      } else {
        // First login: merge the device's guest progress into the new cloud account.
        nextState = mergeAppStates(guestStateRef.current, pending ?? DEFAULT_APP_STATE);
      }

      if (!active) return;
      setState(nextState);
      setHydratedUserId(user.id);
      setWritableUserId(user.id);
      try {
        await uploadSnapshot(user.id, nextState);
        if (active) setStatus('Yerel ve bulut verileri birleştirildi; hesap yedeği güncel.');
      } catch (uploadError) {
        if (active) {
          setStatus('Veriler birleştirildi. İnternet geldiğinde eşitlenecek: ' +
            (uploadError instanceof Error ? uploadError.message : 'Bağlantı hatası'));
        }
      }
    })().catch((error: unknown) => {
      if (!active) return;
      setStatus('Bulut verisi yüklenemedi; cihazdaki verileriniz korunuyor. Bağlantı gelince yeniden denenecek. ' +
        (error instanceof Error ? error.message : 'Bilinmeyen hata'));
    });

    return () => { active = false; };
  }, [authReady, user?.id, hydratedUserId, networkTick, setState, uploadSnapshot]);

  // Guest data is stored locally. Signed-in account data is never written into the guest slot.
  useEffect(() => {
    if (!user || hydratedUserId !== user.id) {
      // Until this account's remote record has been read, keep edits in the guest
      // slot. If the account already has data, it must not silently absorb another
      // person's device-local records.
      guestStateRef.current = state;
      saveAppState(state);
      return;
    }
    if (writableUserId !== user.id) return;

    const snapshot = state;
    savePendingState(user.id, snapshot);
    const timer = window.setTimeout(() => {
      void uploadSnapshot(user.id, snapshot)
        .then(() => setStatus('Değişiklikler hesabınıza kaydedildi.'))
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
      const { error } = await supabase.auth.signUp({ email: email.trim(), password });
      if (error) throw error;
      // When email confirmation is enabled, the user can verify first and sign in later.
      setStatus('Hesap oluşturma isteği alındı. E-posta doğrulaması isteniyorsa gelen kutunuzu kontrol edin.');
    } finally {
      setBusy(false);
    }
  }, []);

  const updatePassword = useCallback(async (password: string) => {
    if (!supabase) throw new Error('Supabase yapılandırılmamış.');
    if (password.length < 8) throw new Error('Yeni parola en az 8 karakter olmalıdır.');
    setBusy(true);
    try {
      const { error } = await supabase.auth.updateUser({ password });
      if (error) throw error;
      setPasswordRecovery(false);
      setStatus('Yeni parolanız başarıyla kaydedildi.');
    } finally {
      setBusy(false);
    }
  }, []);

  const resetPassword = useCallback(async (email: string) => {
    if (!supabase) throw new Error('Supabase yapılandırılmamış.');
    if (!email.trim()) throw new Error('Parola sıfırlama bağlantısı için e-posta adresinizi girin.');
    setBusy(true);
    try {
      const redirectTo = `${window.location.origin}${window.location.pathname}`;
      const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo });
      if (error) throw error;
      setStatus('Parola sıfırlama bağlantısı istenmişse e-posta adresinize gönderildi.');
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
      setStatus('Oturum kapatıldı. Bu cihazdaki misafir verileri korundu.');
    } finally {
      setBusy(false);
    }
  }, [setState]);

  const syncNow = useCallback(async () => {
    const currentUser = userRef.current;
    if (!currentUser || hydratedUserId !== currentUser.id || writableUserId !== currentUser.id) {
      throw new Error('Bulut hesabı henüz eşitlemeye hazır değil.');
    }
    setBusy(true);
    try {
      await uploadSnapshot(currentUser.id, stateRef.current);
      setStatus('Bulut yedeği şimdi güncellendi.');
    } finally {
      setBusy(false);
    }
  }, [hydratedUserId, writableUserId, uploadSnapshot]);

  return {
    configured: isSupabaseConfigured,
    user,
    status,
    busy,
    ready: authReady,
    signIn,
    signUp,
    signOut,
    resetPassword,
    updatePassword,
    passwordRecovery,
    syncNow,
  };
}
