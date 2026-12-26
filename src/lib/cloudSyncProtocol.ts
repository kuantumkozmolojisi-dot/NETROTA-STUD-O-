import type { AppState } from '../types';
import { mergeAppStates, normalizeAppState } from '../data/state';
import { supabase } from './supabase';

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
): Promise<CloudSnapshot> {
  if (!supabase) throw new Error('Supabase yapılandırılmamış.');
  const operationId = newOperationId();
  let candidate = normalizeAppState(initialState);
  if (!candidate) throw new Error('Yerel uygulama verisi doğrulanamadı.');

  for (let attempt = 0; attempt < 6; attempt += 1) {
    const current = await readCloudSnapshot(userId);
    const baseVersion = current?.version ?? 0;
    if (current) candidate = mergeAppStates(candidate, current.state);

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
    if (latest) candidate = mergeAppStates(candidate, latest);
    // A missing document is version zero; retry creates it atomically.
  }

  throw new Error('Eş zamanlı değişiklikler sürüyor. Veriler cihazda korundu; biraz sonra yeniden deneyin.');
}
