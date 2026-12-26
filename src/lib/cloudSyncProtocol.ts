import type { AppState } from '../types';
import { mergeAppStates, normalizeAppState } from '../data/state';
import { supabase } from './supabase';

export interface CloudHistoryItem { version: number; created_at: string; device_id: string; }

export interface CloudSnapshot {
  state: AppState;
  version: number;
  updatedAt?: string;
}

function newOperationId(): string {
  return typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function deviceId(): string {
  const key = 'netrota_studio_device_id_v1';
  try {
    let id = window.localStorage.getItem(key);
    if (!id) {
      id = newOperationId();
      window.localStorage.setItem(key, id);
    }
    return id;
  } catch {
    return 'browser-session';
  }
}

export async function readCloudSnapshot(userId: string): Promise<CloudSnapshot | null> {
  if (!supabase) throw new Error('Supabase yapılandırılmamış.');
  const { data, error } = await supabase
    .from('netrota_sync_documents')
    .select('state,version,updated_at')
    .eq('user_id', userId)
    .maybeSingle();
  if (error) throw error;
  if (!data) return null;
  const state = normalizeAppState(data.state);
  if (!state || !Number.isSafeInteger(Number(data.version)) || Number(data.version) < 1) {
    throw new Error('Bulut senkronizasyon kaydı doğrulanamadı; üzerine yazılmadı.');
  }
  return { state, version: Number(data.version), updatedAt: data.updated_at ?? undefined };
}

/**
 * Optimistic concurrency with bounded rebase. A conflict is archived by the
 * server before the client merges and retries; a failed request never deletes
 * the local pending snapshot.
 */
export async function syncCloudSnapshot(
  userId: string,
  initialState: AppState,
  preferLocal = false,
): Promise<CloudSnapshot> {
  if (!supabase) throw new Error('Supabase yapılandırılmamış.');
  const operationId = newOperationId();
  let candidate = normalizeAppState(initialState);
  if (!candidate) throw new Error('Yerel uygulama verisi doğrulanamadı.');

  for (let attempt = 0; attempt < 6; attempt += 1) {
    const current = await readCloudSnapshot(userId);
    const baseVersion = current?.version ?? 0;
    if (current) candidate = preferLocal ? mergeAppStates(current.state, candidate) : mergeAppStates(candidate, current.state);

    const { data, error } = await supabase.rpc('netrota_sync_apply', {
      p_operation_id: operationId,
      p_base_version: baseVersion,
      p_state: candidate,
      p_device_id: deviceId(),
    });
    if (error) throw error;

    const result = data as {
      status?: 'applied' | 'duplicate' | 'conflict';
      version?: number;
      state?: unknown;
    } | null;
    if (result?.status === 'applied' || result?.status === 'duplicate') {
      const confirmed = normalizeAppState(result.state);
      if (!confirmed || !Number.isSafeInteger(Number(result.version))) {
        throw new Error('Bulut eşitleme yanıtı doğrulanamadı; yerel yedek korundu.');
      }
      return { state: confirmed, version: Number(result.version) };
    }
    if (result?.status !== 'conflict') {
      throw new Error('Bulut eşitleme sonucu anlaşılamadı; yerel yedek korundu.');
    }
    const latest = normalizeAppState(result.state);
    if (latest) candidate = preferLocal ? mergeAppStates(latest, candidate) : mergeAppStates(candidate, latest);
    // A missing document is version zero; retry creates it atomically.
  }

  throw new Error('Eş zamanlı değişiklikler sürüyor. Veriler cihazda korundu; biraz sonra yeniden deneyin.');
}


export async function readCloudHistory(userId: string): Promise<CloudHistoryItem[]> {
  if (!supabase) throw new Error('Supabase yapılandırılmamış.');
  const { data, error } = await supabase
    .from('netrota_sync_history')
    .select('version,created_at,device_id')
    .eq('user_id', userId)
    .order('version', { ascending: false })
    .limit(25);
  if (error) throw error;
  return (data ?? []).map((row) => ({
    version: Number(row.version),
    created_at: row.created_at,
    device_id: row.device_id,
  }));
}

export async function restoreCloudVersion(userId: string, version: number): Promise<CloudSnapshot> {
  if (!supabase) throw new Error('Supabase yapılandırılmamış.');
  const { data, error } = await supabase
    .from('netrota_sync_history')
    .select('state')
    .eq('user_id', userId)
    .eq('version', version)
    .maybeSingle();
  if (error) throw error;
  const historicalState = normalizeAppState(data?.state);
  if (!historicalState) throw new Error('Seçilen geçmiş sürüm bulunamadı veya doğrulanamadı.');
  // Restoring is a new versioned operation; old history is never rewritten.
  return syncCloudSnapshot(userId, historicalState, true);
}
