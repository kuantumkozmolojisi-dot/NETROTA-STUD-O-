import { useCallback, useEffect, useState } from 'react';
import type { Dispatch, SetStateAction } from 'react';
import type { User } from '@supabase/supabase-js';
import type { AppState } from '../types';
import { DEFAULT_APP_STATE, saveAppState } from '../data/seed';
import { createInitialReview } from '../learning/engine';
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
        .select('app_state')
        .eq('user_id', user.id)
        .maybeSingle();

      if (error) throw error;
      if (!active) return;

      if (data?.app_state && isAppState(data.app_state)) {
        const cloudState = data.app_state as AppState;
        const errorBook = Array.isArray(cloudState.errorBook) ? cloudState.errorBook : [];
        const reviewProgress = { ...(cloudState.reviewProgress ?? {}) };
        // Migrate older cloud backups just like local device backups.
        errorBook.filter((entry) => !entry.resolved).forEach((entry) => {
          if (!reviewProgress[entry.questionId]) {
            reviewProgress[entry.questionId] = createInitialReview(entry.questionId);
          }
        });
        const normalizedState: AppState = {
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
        };
        saveAppState(normalizedState);
        setState(normalizedState);
        setStatus('Bulut yedeğiniz yüklendi.');
      } else {
        const { error: saveError } = await supabase
          .from('netrota_studio_state')
          .upsert(
            { user_id: user.id, app_state: state, updated_at: new Date().toISOString() },
            { onConflict: 'user_id' },
          );
        if (saveError) throw saveError;
        setStatus('İlk bulut yedeğiniz oluşturuldu.');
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
    const client = supabase;
    const userId = user.id;

    const timer = window.setTimeout(() => {
      void client
        .from('netrota_studio_state')
        .upsert(
          { user_id: userId, app_state: state, updated_at: new Date().toISOString() },
          { onConflict: 'user_id' },
        )
        .then(({ error }) => {
          setStatus(error ? 'Bulut kaydı başarısız: ' + error.message : 'Değişiklikler buluta kaydedildi.');
        });
    }, 900);

    return () => window.clearTimeout(timer);
  }, [state, user?.id, ready]);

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
      const { error } = await supabase
        .from('netrota_studio_state')
        .upsert(
          { user_id: user.id, app_state: state, updated_at: new Date().toISOString() },
          { onConflict: 'user_id' },
        );
      if (error) throw error;
      setStatus('Bulut yedeği şimdi güncellendi.');
    } finally {
      setBusy(false);
    }
  }, [state, user?.id]);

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
