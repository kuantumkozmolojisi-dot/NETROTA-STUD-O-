import { useCallback, useEffect, useRef, useState } from 'react';
import type { Dispatch, SetStateAction } from 'react';
import type { User } from '@supabase/supabase-js';
import type { AppState } from '../types';
import { DEFAULT_APP_STATE, saveAppState } from '../data/seed';
import { isSupabaseConfigured, supabase } from '../lib/supabase';

function isAppState(value: unknown): value is AppState {
  if (!value || typeof value !== 'object') return false;
  const candidate = value as Partial<AppState>;
  return Boolean(
    candidate.profile && typeof candidate.profile === 'object' &&
    candidate.topicProgress && typeof candidate.topicProgress === 'object' &&
    candidate.topicNotes && typeof candidate.topicNotes === 'object' &&
    Array.isArray(candidate.customQuestions) &&
    Array.isArray(candidate.completedTests) &&
    Array.isArray(candidate.mockExams) &&
    Array.isArray(candidate.errorBook) &&
    Array.isArray(candidate.studyBlocks)
  );
}

export function useCloudSync(state: AppState, setState: Dispatch<SetStateAction<AppState>>) {
  const [user, setUser] = useState<User | null>(null);
  const [hydratedUserId, setHydratedUserId] = useState<string | null>(null);
  const [authReady, setAuthReady] = useState(!isSupabaseConfigured);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState(
    isSupabaseConfigured
      ? 'Yerel kayıt etkin. Bulut yedeği için hesabınıza giriş yapın.'
      : 'Supabase ayarı bulunamadı; yalnızca bu cihazda kayıt yapılır.'
  );
  const stateRef = useRef(state);
  const activeUserIdRef = useRef<string | null>(null);
  stateRef.current = state;

  useEffect(() => {
    if (!supabase) return;
    let active = true;
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (!active) return;
      const nextUser = session?.user ?? null;
      const nextUserId = nextUser?.id ?? null;
      setUser(nextUser);
      const userChanged = nextUserId !== activeUserIdRef.current;
      if (userChanged) {
        activeUserIdRef.current = nextUserId;
        setHydratedUserId(null);
      }
      if (nextUser && userChanged) setStatus('Hesap bulundu; kişisel veriler yükleniyor.');
      else if (!nextUser && event === 'SIGNED_OUT') {
        setStatus('Oturum kapalı. Bu cihazdaki yerel kayıt kullanılıyor.');
        setState(DEFAULT_APP_STATE);
        saveAppState(DEFAULT_APP_STATE);
      }
    });
    void supabase.auth.getSession().then(({ data, error }) => {
      if (!active) return;
      if (error) setStatus('Oturum kontrol edilemedi: ' + error.message);
      setUser(data.session?.user ?? null);
      setAuthReady(true);
    }).catch((error: unknown) => {
      if (!active) return;
      setStatus('Oturum kontrol edilemedi: ' + (error instanceof Error ? error.message : 'Bilinmeyen hata'));
      setAuthReady(true);
    });
    return () => { active = false; subscription.unsubscribe(); };
  }, [setState]);

  useEffect(() => {
    if (!supabase || !authReady || !user) return;
    let active = true;
    setHydratedUserId(null);
    setStatus('Bulut hesabınızdan veriler yükleniyor.');
    void (async () => {
      const { data, error } = await supabase
        .from('netrota_studio_state').select('app_state').eq('user_id', user.id).maybeSingle();
      if (error) throw error;
      if (!active) return;
      if (data?.app_state && isAppState(data.app_state)) {
        setState(data.app_state);
        setStatus('Hesabınızın bulut yedeği yüklendi.');
      } else {
        // Never seed a new account from the previous device/account's local state.
        setState(DEFAULT_APP_STATE);
        const { error: insertError } = await supabase.from('netrota_studio_state').upsert(
          { user_id: user.id, app_state: DEFAULT_APP_STATE, updated_at: new Date().toISOString() },
          { onConflict: 'user_id' }
        );
        if (insertError) throw insertError;
        setStatus('Yeni hesap için boş bir kişisel yedek oluşturuldu.');
      }
      setHydratedUserId(user.id);
    })().catch((error: unknown) => {
      if (!active) return;
      setStatus('Bulut verisi yüklenemedi: ' + (error instanceof Error ? error.message : 'Bilinmeyen hata'));
    });
    return () => { active = false; };
  }, [authReady, user?.id, setState]);

  useEffect(() => {
    if (!user) {
      saveAppState(state);
      return;
    }
    const client = supabase;
    if (!client || hydratedUserId !== user.id) return;
    const snapshot = state;
    const timer = window.setTimeout(() => {
      void client.from('netrota_studio_state').upsert(
        { user_id: user.id, app_state: snapshot, updated_at: new Date().toISOString() },
        { onConflict: 'user_id' }
      ).then(({ error }) => {
        setStatus(error ? 'Bulut kaydı başarısız: ' + error.message : 'Değişiklikler hesabınıza kaydedildi.');
      });
    }, 900);
    return () => window.clearTimeout(timer);
  }, [state, user?.id, hydratedUserId]);

  const signIn = useCallback(async (email: string, password: string) => {
    if (!supabase) throw new Error('Supabase yapılandırılmamış.');
    setBusy(true);
    try {
      const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
      if (error) throw error;
    } finally { setBusy(false); }
  }, []);

  const signUp = useCallback(async (email: string, password: string) => {
    if (!supabase) throw new Error('Supabase yapılandırılmamış.');
    setBusy(true);
    try {
      const { data, error } = await supabase.auth.signUp({ email: email.trim(), password });
      if (error) throw error;
      if (!data.session) {
        throw new Error('Supabase bu projede e-posta doğrulaması bekliyor. Doğrulamayı kapatmak için Auth > Sign In / Providers bölümünde Confirm email ayarını kapatın.');
      }
    } finally { setBusy(false); }
  }, []);

  const signOut = useCallback(async () => {
    if (!supabase) return;
    setBusy(true);
    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      setState(DEFAULT_APP_STATE);
      saveAppState(DEFAULT_APP_STATE);
    } finally { setBusy(false); }
  }, [setState]);

  const syncNow = useCallback(async () => {
    if (!supabase || !user || hydratedUserId !== user.id) throw new Error('Hesap verileri henüz hazır değil. Biraz sonra tekrar deneyin.');
    setBusy(true);
    try {
      const { error } = await supabase.from('netrota_studio_state').upsert(
        { user_id: user.id, app_state: stateRef.current, updated_at: new Date().toISOString() },
        { onConflict: 'user_id' }
      );
      if (error) throw error;
      setStatus('Bulut yedeği şimdi güncellendi.');
    } finally { setBusy(false); }
  }, [user?.id, hydratedUserId]);

  return {
    configured: isSupabaseConfigured, user, status, busy,
    ready: authReady && (!user || hydratedUserId === user.id),
    signIn, signUp, signOut, syncNow
  };
}
