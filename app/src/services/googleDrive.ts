/**
 * Backup ke Google Drive memakai folder aplikasi tersembunyi (appDataFolder).
 * Scope `drive.appdata` hanya memberi akses ke file milik aplikasi ini —
 * Dapin tidak bisa melihat file Drive pengguna yang lain.
 */
import {
  GoogleSignin,
  isErrorWithCode,
  isSuccessResponse,
  statusCodes,
  type User,
} from '@react-native-google-signin/google-signin';

const DRIVE_SCOPE = 'https://www.googleapis.com/auth/drive.appdata';
const FILE_NAME = 'dapin-backup.json';
const API = 'https://www.googleapis.com/drive/v3';
const UPLOAD = 'https://www.googleapis.com/upload/drive/v3';

let configured = false;

export function configureGoogle() {
  if (configured) return;
  GoogleSignin.configure({
    // Client ID tipe "Web application" dari Google Cloud Console.
    // Diisi lewat EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID (lihat README).
    webClientId: process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID || undefined,
    scopes: [DRIVE_SCOPE],
  });
  configured = true;
}

export type DriveAccount = Pick<User['user'], 'name' | 'email' | 'photo'>;

export async function currentAccount(): Promise<DriveAccount | null> {
  configureGoogle();
  const u = GoogleSignin.getCurrentUser();
  if (u) return u.user;
  if (!GoogleSignin.hasPreviousSignIn()) return null;
  const res = await GoogleSignin.signInSilently();
  return res.type === 'success' ? res.data.user : null;
}

/** Membuka dialog akun Google. Mengembalikan null bila pengguna membatalkan. */
export async function signIn(): Promise<DriveAccount | null> {
  configureGoogle();
  try {
    await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
    const res = await GoogleSignin.signIn();
    if (!isSuccessResponse(res)) return null;
    if (!res.data.scopes.includes(DRIVE_SCOPE)) {
      const granted = await GoogleSignin.addScopes({ scopes: [DRIVE_SCOPE] });
      if (!granted || !isSuccessResponse(granted)) {
        throw new Error('Izin Google Drive dibutuhkan untuk backup.');
      }
    }
    return res.data.user;
  } catch (e) {
    throw humanize(e);
  }
}

export async function signOut() {
  configureGoogle();
  await GoogleSignin.signOut();
}

async function token(): Promise<string> {
  configureGoogle();
  if (!GoogleSignin.getCurrentUser()) {
    const res = await GoogleSignin.signInSilently();
    if (res.type !== 'success') throw new Error('Masuk ke akun Google dulu.');
  }
  const { accessToken } = await GoogleSignin.getTokens();
  return accessToken;
}

/** fetch ber-Authorization; sekali coba ulang dengan token baru bila 401. */
async function authed(url: string, init: RequestInit = {}, retry = true): Promise<Response> {
  const t = await token();
  const res = await fetch(url, {
    ...init,
    headers: { ...(init.headers as Record<string, string>), Authorization: `Bearer ${t}` },
  });
  if (res.status === 401 && retry) {
    await GoogleSignin.clearCachedAccessToken(t);
    return authed(url, init, false);
  }
  if (!res.ok) {
    const body = await res.text().catch(() => '');
    throw new Error(`Google Drive menolak permintaan (${res.status}). ${body.slice(0, 160)}`);
  }
  return res;
}

export type BackupInfo = { id: string; modifiedTime: string; size: number };

export async function findBackup(): Promise<BackupInfo | null> {
  const q = encodeURIComponent(`name = '${FILE_NAME}' and trashed = false`);
  const res = await authed(
    `${API}/files?spaces=appDataFolder&q=${q}&orderBy=modifiedTime desc&pageSize=1&fields=files(id,modifiedTime,size)`,
  );
  const json = (await res.json()) as { files: { id: string; modifiedTime: string; size?: string }[] };
  const f = json.files[0];
  return f ? { id: f.id, modifiedTime: f.modifiedTime, size: Number(f.size ?? 0) } : null;
}

function multipart(metadata: object, content: string) {
  const boundary = `dapin-${Date.now().toString(36)}`;
  const body =
    `--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify(metadata)}\r\n` +
    `--${boundary}\r\nContent-Type: application/json\r\n\r\n${content}\r\n` +
    `--${boundary}--`;
  return { body, contentType: `multipart/related; boundary=${boundary}` };
}

/** Membuat atau menimpa satu file backup. */
export async function uploadBackup(json: string): Promise<BackupInfo> {
  const existing = await findBackup();
  const meta = existing ? { name: FILE_NAME } : { name: FILE_NAME, parents: ['appDataFolder'] };
  const { body, contentType } = multipart(meta, json);
  const url = existing
    ? `${UPLOAD}/files/${existing.id}?uploadType=multipart&fields=id,modifiedTime,size`
    : `${UPLOAD}/files?uploadType=multipart&fields=id,modifiedTime,size`;
  const res = await authed(url, {
    method: existing ? 'PATCH' : 'POST',
    headers: { 'Content-Type': contentType },
    body,
  });
  const f = (await res.json()) as { id: string; modifiedTime: string; size?: string };
  return { id: f.id, modifiedTime: f.modifiedTime, size: Number(f.size ?? json.length) };
}

export async function downloadBackup(id: string): Promise<unknown> {
  const res = await authed(`${API}/files/${id}?alt=media`);
  return res.json();
}

// ---------- File biner (foto bukti pembayaran) ----------

export type DriveFile = { id: string; name: string };

/** Semua file di appDataFolder yang namanya diawali `prefix`. */
export async function listFiles(prefix: string): Promise<DriveFile[]> {
  const q = encodeURIComponent(`name contains '${prefix}' and trashed = false`);
  const out: DriveFile[] = [];
  let page: string | undefined;
  do {
    const res = await authed(
      `${API}/files?spaces=appDataFolder&q=${q}&pageSize=1000&fields=nextPageToken,files(id,name)${page ? `&pageToken=${page}` : ''}`,
    );
    const json = (await res.json()) as { nextPageToken?: string; files: DriveFile[] };
    out.push(...json.files.filter((f) => f.name.startsWith(prefix)));
    page = json.nextPageToken;
  } while (page);
  return out;
}

/** Upload resumable: metadata dulu (agar bisa masuk appDataFolder), lalu isi file. */
export async function uploadBinary(name: string, bytes: Uint8Array<ArrayBuffer>, mimeType: string): Promise<void> {
  const start = await authed(`${UPLOAD}/files?uploadType=resumable`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=UTF-8', 'X-Upload-Content-Type': mimeType },
    body: JSON.stringify({ name, parents: ['appDataFolder'] }),
  });
  const session = start.headers.get('Location') ?? start.headers.get('location');
  if (!session) throw new Error('Google Drive tidak memberi alamat upload.');
  const res = await fetch(session, { method: 'PUT', headers: { 'Content-Type': mimeType }, body: bytes });
  if (!res.ok) throw new Error(`Upload foto bukti gagal (${res.status}).`);
}

export async function downloadBinary(id: string): Promise<Uint8Array> {
  const res = await authed(`${API}/files/${id}?alt=media`);
  return new Uint8Array(await res.arrayBuffer());
}

export async function deleteFile(id: string): Promise<void> {
  await authed(`${API}/files/${id}`, { method: 'DELETE' });
}

function humanize(e: unknown): Error {
  if (isErrorWithCode(e)) {
    switch (e.code) {
      case statusCodes.IN_PROGRESS:
        return new Error('Proses masuk sedang berjalan.');
      case statusCodes.PLAY_SERVICES_NOT_AVAILABLE:
        return new Error('Google Play Services tidak tersedia atau perlu diperbarui.');
      default:
        // DEVELOPER_ERROR biasanya = SHA-1 / client ID belum terdaftar.
        return new Error(
          e.code === '10' || /DEVELOPER_ERROR/i.test(e.message)
            ? 'Konfigurasi Google belum cocok (SHA-1 atau Client ID). Lihat README bagian Google Drive.'
            : e.message,
        );
    }
  }
  return e instanceof Error ? e : new Error(String(e));
}
