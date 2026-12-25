import { parseDatabase } from '../data/store';
import type { Database } from '../data/types';
import { downloadBackup, findBackup, uploadBackup, type BackupInfo } from './googleDrive';

export const AUTO_BACKUP_INTERVAL_MS = 24 * 60 * 60 * 1000;

/** Isi file backup: seluruh database tanpa status backup itu sendiri. */
export function serialize(db: Database): string {
  const { lastBackupError: _e, ...meta } = db.meta;
  return JSON.stringify({ ...db, meta, exportedAt: new Date().toISOString(), app: 'dapin' });
}

export async function backupNow(db: Database): Promise<BackupInfo> {
  return uploadBackup(serialize(db));
}

export async function fetchRemote(): Promise<{ info: BackupInfo; db: Database } | null> {
  const info = await findBackup();
  if (!info) return null;
  const raw = await downloadBackup(info.id);
  return { info, db: parseDatabase(raw) };
}

export function isAutoBackupDue(db: Database): boolean {
  if (!db.meta.autoBackup) return false;
  if (!db.meta.lastBackupAt) return db.loans.length > 0;
  return Date.now() - new Date(db.meta.lastBackupAt).getTime() > AUTO_BACKUP_INTERVAL_MS;
}
