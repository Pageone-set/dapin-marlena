import { hasProof, proofFile, referencedProofs } from '../data/proofs';
import { parseDatabase } from '../data/store';
import type { Database } from '../data/types';
import {
  deleteFile,
  downloadBackup,
  downloadBinary,
  findBackup,
  listFiles,
  uploadBackup,
  uploadBinary,
  type BackupInfo,
} from './googleDrive';

/** Foto bukti disimpan sebagai file terpisah di appDataFolder: `proof-<nama file>`. */
const PROOF_PREFIX = 'proof-';

export const AUTO_BACKUP_INTERVAL_MS = 24 * 60 * 60 * 1000;

/** Isi file backup: seluruh database tanpa status backup itu sendiri. */
export function serialize(db: Database): string {
  const { lastBackupError: _e, ...meta } = db.meta;
  return JSON.stringify({ ...db, meta, exportedAt: new Date().toISOString(), app: 'dapin' });
}

export async function backupNow(db: Database): Promise<BackupInfo> {
  const info = await uploadBackup(serialize(db));
  await syncProofsUp(db);
  return info;
}

/** Upload foto bukti yang belum ada di Drive; hapus yang sudah tidak dipakai. */
async function syncProofsUp(db: Database) {
  const used = referencedProofs(db);
  const remote = await listFiles(PROOF_PREFIX);
  const remoteNames = new Set(remote.map((f) => f.name.slice(PROOF_PREFIX.length)));
  for (const name of used) {
    if (remoteNames.has(name) || !hasProof(name)) continue;
    await uploadBinary(PROOF_PREFIX + name, await proofFile(name).bytes(), 'image/jpeg');
  }
  for (const f of remote) {
    if (!used.has(f.name.slice(PROOF_PREFIX.length))) await deleteFile(f.id);
  }
}

/** Setelah pulihkan: unduh foto bukti yang dipakai tapi belum ada di HP ini. */
export async function restoreProofs(db: Database): Promise<number> {
  const used = referencedProofs(db);
  const missing = [...used].filter((n) => !hasProof(n));
  if (missing.length === 0) return 0;
  const remote = new Map((await listFiles(PROOF_PREFIX)).map((f) => [f.name.slice(PROOF_PREFIX.length), f.id]));
  let n = 0;
  for (const name of missing) {
    const id = remote.get(name);
    if (!id) continue;
    proofFile(name).write(await downloadBinary(id));
    n += 1;
  }
  return n;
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
