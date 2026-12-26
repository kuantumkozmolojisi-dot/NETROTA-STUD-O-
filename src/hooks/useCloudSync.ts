import { useCallback, useEffect, useRef, useState } from 'react';
import type { Dispatch, SetStateAction } from 'react';
import type { User } from '@supabase/supabase-js';
import type { AppState } from '../types';
import { DEFAULT_APP_STATE, saveAppState } from '../data/seed';
import { createInitialReview } from '../learning/engine';
import { mergeAppStates } from '../lib/syncMerge';
import { isSupabaseConfigured, supabase } from '../lib/supabase';

function isAppState(value: unknown): value is AppState {
  if (!value || typeof value !== 'object') return false;
  const candidate = value as Partial<AppState>;
  return Boolean(
    candidate.profile &&
    typeof candidate.profile === 'object' &&
    candidate.topicProgress &&
    typeof candidate.topicProgress === 'object' &&
    Array.isArray(candidate.customQuestions) &&
    Array.isArray(candidate.completedTests) &&
    Array.isArray(candidate.mockExams) &&
    Array.isArray(candidate.errorBook) &&
    Array.isArray(candidate.studyBlocks)
  );
}

function normalizeAppState(cloudState: AppState): AppState {
  const errorBook = Array.isArray(cloudState.errorBook) ? cloudState.errorBook : [];
  const reviewProgress = { ...(cloudState.reviewProgress ?? {}) };
  errorBook.filter((entry) => !entry.resolved).forEach((entry) => {
    if (!reviewProgress[entry.questionId]) {
      reviewProgress[entry.questionId] = createInitialReview(entry.questionId);
    }
  });
  return {
    ...DEFAULT_APP_STATE,
    ...cloudState,
    profile: { ...DEFAULT_APP_STATE.profile, ...(cloudState.profile ?? {}) },
    topicProgress: { ...DEFAULT_APP_STATE.topicProgress, ...(cloudState.topicProgress ?? {}) },
    topicNotes: { ...DEFAULT_APP_STATE.topicNotes, ...(cloudState.topicNotes ?? {}) },
    reviewProgress,
    questionReviews: { ...DEFAULT_APP_STATE.questionReviews, ...(cloudState.questionReviews ?? {}) },
    customQuestions: Array.isArray(cloudState.customQuestions) ? cloudState.customQuestions : [],
    completedTests: Array.isArray(cloudState.completedTests) ? cloudState.completedTests : [],
    mockExams: Array.isArray(cloudState.mockExams) ? cloudState.mockExams : [],
    errorBook,
    studyBlocks: Array.isArray(cloudState.studyBlocks) ? cloudState.studyBlocks : [],
    activeExamSession: cloudState.activeExamSession ?? null,
    activeExamSessionClearedAt: cloudState.activeExamSessionClearedAt ?? null,
    completedExamSessionIds: Array.isArray(cloudState.completedExamSessionIds) ? cloudState.completedExamSessionIds : [],
  };
}

function getDeviceId(): string {
  const key = 'netrota_sync_device_id_v1';
  try {
    const existing = window.localStorage.getItem(key);
    if (existing) return existing;
    const created = crypto.randomUUID();
    window.localStorage.setItem(key, created);
    return created;
  } catch {
    return 'ephemeral-' + crypto.randomUUID();
  }
}

export function useCloudSync(
  state: AppState,
  setState: Dispatch<SetStateAction<AppState>>,
) {
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(!isSupabaseConfigured);
  const [busy, setBusy] = useState(false);
  const [passwordRecovery, setPasswordRecovery] = useState(false);
  const [status, setStatus] = useState(
    isSupabaseConfigured
      ? 'Yerel kayıt etkin. Bulut yedeği için hesabınıza giriş yapın.'
      : 'Supabase ayarı bulunamadı; yalnızca bu cihazda kayıt yapılır.',
  );
  const versionRef = useRef(0);
  const saveQueueRef = useRef<Promise<void>>(Promise.resolve());

  const persistSnapshot = useCallback((snapshot: AppState, resolvesChangeId?: string) => {
    if (!supabase || !user) return Promise.reject(new Error('Bulut kaydı için oturum gerekli.'));
    const client = supabase;
    const userId = user.id;
    const job = saveQueueRef.current.then(async () => {
      const changeId = crypto.randomUUID();
      const save = async (expectedVersion: number, payload: AppState, writeChangeId: string, resolves?: string) => {
        const { data: authData, error: authError } = await client.auth.getUser();
        if (authError || authData.user?.id !== userId) {
          throw new Error('Oturum değişti; önceki hesaba ait veri yeni hesaba gönderilmedi.');
        }
        const { data, error } = await client.rpc('netrota_save_studio_state', {
          p_expected_version: expectedVersion,
          p_app_state: payload,
          p_change_id: writeChangeId,
          p_device_id: getDeviceId(),
          p_resolves_change_id: resolves ?? null,
        });
        if (error) throw error;
        return data as {
          saved?: boolean;
          conflict?: boolean;
          version?: number;
          current_version?: number;
          current_app_state?: unknown;
        };
      };

      let result = await save(versionRef.current, snapshot, changeId, resolvesChangeId);
      if (result.saved) {
        versionRef.current = result.version ?? versionRef.current;
        setStatus('Değişiklikler sürümlü olarak buluta kaydedildi.');
        return;
      }
      if (!result.conflict) throw new Error('Bulut kaydı doğrulanamadı.');

      const remote = isAppState(result.current_app_state)
        ? normalizeAppState(result.current_app_state)
        : DEFAULT_APP_STATE;
      const merged = mergeAppStates(snapshot, remote);
      const staleChangeId = changeId;
      versionRef.current = result.current_version ?? versionRef.current;
      const retryChangeId = crypto.randomUUID();
      result = await save(versionRef.current, merged, retryChangeId, staleChangeId);
      if (!result.saved) {
        setStatus('Senkronizasyon çakışması arşivlendi. Yerel ve bulut kopyaları korundu; yeniden eşitleme gerekli.');
        throw new Error('Eş zamanlı cihaz değişikliği nedeniyle otomatik birleştirme tamamlanamadı.');
      }
      versionRef.current = result.version ?? versionRef.current;
      saveAppState(merged);
      setState(merged);
      setStatus('Cihazlar arası değişiklikler birleştirildi; iki özgün sürüm de kurtarma geçmişinde saklandı.');
    });
    saveQueueRef.current = job.catch(() => undefined);
    return job;
  }, [user?.id]);

  useEffect(() => {
    if (!supabase) {
      setReady(true);
      return;
    }

    let active = true;
    void supabase.auth.getSession().then(({ data, error }) => {
      if (!active) return;
      if (error) {
        setStatus('Oturum kontrol edilemedi: ' + error.message);
        setReady(true);
        return;
      }
      setUser(data.session?.user ?? null);
      if (!data.session) setReady(true);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'PASSWORD_RECOVERY') setPasswordRecovery(true);
      setUser(session?.user ?? null);
      if (session) {
        setReady(false);
        setStatus('Hesap bulundu; bulut verileri yükleniyor.');
      } else {
        setReady(true);
        setStatus('Yerel kayıt etkin. Bulut yedeği için giriş yapın.');
      }
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!supabase || !user) return;

    let active = true;
    setReady(false);
    setStatus('Supabase bulut verileri yükleniyor.');

    void (async () => {
      const { data, error } = await supabase
        .from('netrota_studio_state')
        .select('app_state, version')
        .eq('user_id', user.id)
        .maybeSingle();

      if (error) throw error;
      if (!active) return;

      if (data?.app_state && isAppState(data.app_state)) {
        versionRef.current = Number(data.version ?? 1);
        const cloudState = normalizeAppState(data.app_state as AppState);
        const localBelongsToAccount = !state.profile.email ||
          state.profile.email.trim().toLowerCase() === (user.email ?? '').trim().toLowerCase();
        const localState = localBelongsToAccount ? state : DEFAULT_APP_STATE;
        const mergedState = mergeAppStates(localState, cloudState);
        mergedState.profile.email = user.email ?? mergedState.profile.email;
        saveAppState(mergedState);
        setState(mergedState);
        setStatus('Bulut yedeği ve bu cihazdaki kayıtlar birleştirildi.');
      } else {
        versionRef.current = 0;
        const localBelongsToAccount = !state.profile.email ||
          state.profile.email.trim().toLowerCase() === (user.email ?? '').trim().toLowerCase();
        const sourceState = localBelongsToAccount ? state : DEFAULT_APP_STATE;
        const initialState = { ...sourceState, profile: { ...sourceState.profile } };
        initialState.profile.email = user.email ?? initialState.profile.email;
        saveAppState(initialState);
        setState(initialState);
        await persistSnapshot(initialState);
        setStatus('Bu hesap için ilk sürümlü bulut yedeği oluşturuldu.');
      }
      setReady(true);
    })().catch((error: unknown) => {
      if (!active) return;
      const message = error instanceof Error ? error.message : 'Bilinmeyen hata';
      setStatus('Bulut verisi yüklenemedi: ' + message);
      setReady(true);
    });

    return () => {
      active = false;
    };
  }, [user?.id]);

  useEffect(() => {
    saveAppState(state);
    if (!supabase || !user || !ready) return;
    const timer = window.setTimeout(() => {
      void persistSnapshot(state).catch((error: unknown) => {
        const message = error instanceof Error ? error.message : 'Bilinmeyen hata';
        setStatus('Bulut kaydı beklemede: ' + message);
      });
    }, 700);

    return () => window.clearTimeout(timer);
  }, [state, user?.id, ready, persistSnapshot]);

  const signIn = useCallback(async (email: string, password: string) => {
    if (!supabase) throw new Error('Supabase yapılandırılmamış.');
    setBusy(true);
    try {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;
    } finally {
      setBusy(false);
    }
  }, []);

  const signUp = useCallback(async (email: string, password: string) => {
    if (!supabase) throw new Error('Supabase yapılandırılmamış.');
    setBusy(true);
    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: { emailRedirectTo: window.location.origin },
      });
      if (error) throw error;
      if (!data.session) {
        setStatus('Kayıt oluşturuldu. E-posta doğrulaması istenirse gelen kutunuzu kontrol edin.');
      }
    } finally {
      setBusy(false);
    }
  }, []);

  const resetPassword = useCallback(async (email: string) => {
    if (!supabase) throw new Error('Supabase yapılandırılmamış.');
    setBusy(true);
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: window.location.origin,
      });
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
      setPasswordRecovery(false);
    } finally {
      setBusy(false);
    }
  }, []);

  const syncNow = useCallback(async () => {
    if (!supabase || !user) throw new Error('Önce hesabınıza giriş yapmalısınız.');
    setBusy(true);
    try {
      await persistSnapshot(state);
      setStatus('Bulut yedeği şimdi sürümlü olarak güncellendi.');
    } finally {
      setBusy(false);
    }
  }, [state, user?.id, persistSnapshot]);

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
  };
}
