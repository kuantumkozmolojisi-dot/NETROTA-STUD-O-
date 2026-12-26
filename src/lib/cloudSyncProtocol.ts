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
  void userId; // Ownership is derived from auth.uid() inside the database RPC.
  const { data, error } = await supabase.rpc('netrota_sync_get');
  if (error) throw error;
  const row = data as { state?: unknown; version?: number | string; updated_at?: string } | null;
  if (!row) return null;
  const state = normalizeAppState(row.state);
  if (!state || !Number.isSafeInteger(Number(row.version)) || Number(row.version) < 1) {
    throw new Error('Bulut senkronizasyon kaydı doğrulanamadı; üzerine yazılmadı.');
  }
  return { state, version: Number(row.version), updatedAt: row.updated_at ?? undefined };
}

/**
 * Optimistic concurrency with bounded rebase. A conflict is archived by the
 * server before the client merges and retries; a failed request never deletes
 * the local pending snapshot.
 */
function baseVersionKey(userId: string): string {
  return 'netrota_studio_sync_base_v1:' + userId;
}

function readBaseVersion(userId: string): number | null {
  try {
    const value = window.localStorage.getItem(baseVersionKey(userId));
    if (value === null) return null;
    const parsed = Number(value);
    return Number.isSafeInteger(parsed) && parsed >= 0 ? parsed : null;
  } catch {
    return null;
  }
}

export function getLastAcknowledgedVersion(userId: string): number | null {
  return readBaseVersion(userId);
}

function writeBaseVersion(userId: string, version: number): void {
  try {
    const current = readBaseVersion(userId);
    if (current !== null && current > version) return;
    window.localStorage.setItem(baseVersionKey(userId), String(version));
  } catch {
    // The server version still protects writes when browser storage is unavailable.
  }
}

/**
 * Compare-and-swap against the last version this device successfully observed.
 * A stale device therefore creates a durable conflict record before rebasing.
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

  let expectedVersion = readBaseVersion(userId);
  if (expectedVersion === null) {
    const current = await readCloudSnapshot(userId);
    expectedVersion = current?.version ?? 0;
    if (current) {
      candidate = preferLocal
        ? mergeAppStates(current.state, candidate)
        : mergeAppStates(candidate, current.state);
    }
  }

  let resolvesChangeId: string | null = null;
  for (let attempt = 0; attempt < 6; attempt += 1) {
    const { data, error } = await supabase.rpc('netrota_save_studio_state', {
      p_expected_version: expectedVersion,
      p_app_state: candidate,
      p_change_id: operationId,
      p_device_id: deviceId(),
      p_resolves_change_id: resolvesChangeId,
    });
    if (error) throw error;

    const result = data as {
      saved?: boolean;
      conflict?: boolean;
      duplicate?: boolean;
      version?: number;
      current_version?: number;
      current_app_state?: unknown;
    } | null;
    if (result?.saved === true && result.conflict === false) {
      const version = Number(result.version);
      if (!Number.isSafeInteger(version) || version < 1) {
        throw new Error('Bulut eşitleme yanıtı doğrulanamadı; yerel yedek korundu.');
      }
      writeBaseVersion(userId, version);
      return { state: candidate, version };
    }
    if (result?.conflict !== true) {
      throw new Error('Bulut eşitleme sonucu anlaşılamadı; yerel yedek korundu.');
    }

    const latest = normalizeAppState(result.current_app_state);
    expectedVersion = Number(result.current_version ?? 0);
    if (!Number.isSafeInteger(expectedVersion) || expectedVersion < 0) {
      throw new Error('Bulut sürüm bilgisi geçersiz; yerel yedek korundu.');
    }
    if (latest) {
      candidate = preferLocal
        ? mergeAppStates(latest, candidate)
        : mergeAppStates(candidate, latest);
    }
    // Existing RPC resolves this exact conflict when the rebased write succeeds.
    resolvesChangeId = operationId;
  }

  throw new Error('Eş zamanlı değişiklikler sürüyor. Veriler cihazda korundu; biraz sonra yeniden deneyin.');
}

export async function readCloudHistory(userId: string): Promise<CloudHistoryItem[]> {
  if (!supabase) throw new Error('Supabase yapılandırılmamış.');
  void userId;
  const { data, error } = await supabase.rpc('netrota_sync_history');
  if (error) throw error;
  const rows = (data ?? []) as { version: number | string; created_at: string; device_id: string }[];
  return rows.map((row) => ({
    version: Number(row.version),
    created_at: row.created_at,
    device_id: row.device_id,
  }));
}

export async function restoreCloudVersion(userId: string, version: number): Promise<CloudSnapshot> {
  if (!supabase) throw new Error('Supabase yapılandırılmamış.');
  void userId;
  const { data, error } = await supabase.rpc('netrota_sync_get_version', { p_version: version });
  if (error) throw error;
  const row = data as { state?: unknown } | null;
  const historicalState = normalizeAppState(row?.state);
  if (!historicalState) throw new Error('Seçilen geçmiş sürüm bulunamadı veya doğrulanamadı.');
  // Restoring is a new versioned operation; old history is never rewritten.
  return syncCloudSnapshot(userId, historicalState, true);
}
