import type { AppState } from '../types';
import { BACKUP_SCHEMA_VERSION, CONTENT_REVISION } from './contentVersion';
import { normalizeAppState } from './state';

export const BACKUP_FORMAT = 'netrota-studio-backup';

interface BackupEnvelope {
  format: typeof BACKUP_FORMAT;
  schemaVersion: number;
  contentRevision: string;
  exportedAt: string;
  state: AppState;
}

export function createBackupText(state: AppState, exportedAt = new Date().toISOString()): string {
  const backup: BackupEnvelope = {
    format: BACKUP_FORMAT,
    schemaVersion: BACKUP_SCHEMA_VERSION,
    contentRevision: CONTENT_REVISION,
    exportedAt,
    state,
  };
  return JSON.stringify(backup, null, 2);
}

/** Accepts the current envelope and legacy raw AppState JSON exports. */
export function parseBackupText(raw: string): AppState | null {
  try {
    const parsed: unknown = JSON.parse(raw);
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed) && 'format' in parsed) {
      const envelope = parsed as Partial<BackupEnvelope>;
      if (envelope.format !== BACKUP_FORMAT || envelope.schemaVersion !== BACKUP_SCHEMA_VERSION) return null;
      return normalizeAppState(envelope.state);
    }
    return normalizeAppState(parsed);
  } catch {
    return null;
  }
}
