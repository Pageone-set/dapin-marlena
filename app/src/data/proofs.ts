/**
 * Foto bukti pembayaran (mis. screenshot transfer yang dikirim lewat WhatsApp).
 * File disimpan di folder dokumen aplikasi: `proofs/<uuid>.jpg`. Di Payment hanya
 * nama filenya yang disimpan, karena path folder dokumen bisa berubah setelah pasang ulang.
 */
import { randomUUID } from 'expo-crypto';
import { Directory, File, Paths } from 'expo-file-system';
import * as ImagePicker from 'expo-image-picker';
import type { Database } from './types';

const DIR = 'proofs';

function dir(): Directory {
  const d = new Directory(Paths.document, DIR);
  if (!d.exists) d.create({ intermediates: true, idempotent: true });
  return d;
}

export function proofFile(name: string): File {
  return new File(dir(), name);
}

export function proofUri(name: string): string {
  return proofFile(name).uri;
}

export function hasProof(name: string): boolean {
  return proofFile(name).exists;
}

/**
 * Membuka galeri (screenshot dan foto dari WhatsApp ada di sini), menyalin gambar
 * ke folder aplikasi, lalu mengembalikan nama filenya. Null bila dibatalkan.
 */
export async function pickProof(): Promise<string | null> {
  const res = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    quality: 0.6,
    allowsMultipleSelection: false,
  });
  if (res.canceled || !res.assets[0]) return null;
  const name = `${randomUUID()}.jpg`;
  new File(res.assets[0].uri).copy(proofFile(name));
  return name;
}

export function deleteProof(name: string | undefined) {
  if (!name) return;
  const f = proofFile(name);
  if (f.exists) f.delete();
}

/** Semua nama file gambar yang dipakai database: bukti pembayaran dan foto identitas. */
export function referencedProofs(db: Database): Set<string> {
  const s = new Set<string>();
  for (const l of db.loans) for (const p of l.payments) if (p.proof) s.add(p.proof);
  for (const c of Object.values(db.contacts)) if (c.idPhoto) s.add(c.idPhoto);
  return s;
}

/** Menghapus file bukti yang tidak lagi dipakai (mis. setelah pulihkan backup). */
export function pruneProofs(db: Database) {
  const used = referencedProofs(db);
  for (const item of dir().list()) {
    if (item instanceof File && !used.has(item.name)) item.delete();
  }
}
