# Dapin Marlena — catatan dana pinjam

Aplikasi React Native (Expo SDK 58, Expo Router, TypeScript) untuk mencatat **piutang** (uang yang saya pinjamkan), cicilan mingguan, jatuh tempo, dengan backup ke **Google Drive**. APK dibuild otomatis oleh **GitHub Actions** setiap push.

```
.
├── CLAUDE.md              Aturan proyek (kode, token, bahasa, aksesibilitas, git)
├── design/project/        Design system (token, tipografi, ikon, spacing, wireframe)
├── design/assets/         Logo asli
├── app/                   Aplikasi React Native
│   ├── src/app/           Layar (Expo Router): welcome, (tabs)/, loan/new, loan/[id], backup
│   ├── src/components/    Komponen UI sesuai design system
│   ├── src/theme/         tokens.ts (salinan token design system) + ThemeProvider
│   ├── src/data/          Model, penyimpanan lokal (AsyncStorage), format Rupiah & status
│   ├── src/services/      Google Drive (appDataFolder), backup otomatis
│   └── plugins/           Config plugin signing release
└── .github/workflows/     android.yml — typecheck + build APK/AAB
```

## Fitur

- Beranda: piutang berjalan, uang masuk minggu ini, nominal terlambat, filter Semua/Jatuh tempo/Terlambat, pencarian, daftar terurut (terlambat → jatuh tempo → berjalan).
- Catat / ubah pinjaman: arah, kontak (dengan saran), nominal berformat otomatis, tanggal, jatuh tempo + pintasan (1 minggu…3 bulan), catatan.
- Detail: sisa + progress, riwayat pembayaran, catat pembayaran (25% / 50% / Lunasi), tandai lunas, ingatkan (share teks sopan), hapus.
- Kontak: sisa piutang per orang. Laporan: piutang belum/sudah kembali, total jasa, jumlah per status.
- Backup Google Drive: manual, pulihkan (dengan konfirmasi), otomatis harian. Tema terang/gelap mengikuti sistem.

## Menjalankan lokal

Butuh Node 22+, JDK 17, Android SDK. Aplikasi memakai modul native (Google Sign-In), jadi **tidak bisa di Expo Go** — pakai development build:

```powershell
cd app
```

```powershell
npm ci
```

```powershell
Copy-Item .env.example .env
```

```powershell
npm run android
```

## Google Drive (sekali setup)

Backup memakai scope `drive.appdata`: file `dapin-backup.json` disimpan di folder aplikasi tersembunyi di Drive pengguna; aplikasi tidak bisa membaca file Drive lain.

1. Buka Google Cloud Console → buat project → **APIs & Services › Library** → aktifkan **Google Drive API**.
2. **OAuth consent screen**: tipe External, isi nama aplikasi, tambahkan scope `.../auth/drive.appdata`. Selama status *Testing*, tambahkan akun Google penguji di *Test users*.
3. **Credentials › Create OAuth client ID**:
   - Tipe **Web application** → salin Client ID → ini `GOOGLE_WEB_CLIENT_ID`.
   - Tipe **Android** → package `id.dapin.app` + **SHA-1** dari keystore yang menandatangani APK. Buat satu klien Android untuk setiap keystore yang dipakai (debug dan release).
4. Cara mendapatkan SHA-1:
   - Keystore release milik sendiri: `keytool -list -v -keystore upload.jks -alias <alias>`
   - Tanpa keystore release, CI memakai debug keystore template Expo. Jalankan `npx expo prebuild -p android` lalu `keytool -list -v -keystore android/app/debug.keystore -storepass android`.

Error `DEVELOPER_ERROR` saat masuk = SHA-1/package belum terdaftar, atau Web Client ID salah.

## GitHub: push & build otomatis

```powershell
git remote add origin https://github.com/<user>/<repo>.git
```

```powershell
git push -u origin main
```

Workflow `.github/workflows/android.yml` berjalan pada push ke `main`, pull request, tag `v*`, atau manual (*Run workflow*):

1. `npm ci` → `tsc --noEmit` → `expo-doctor`
2. `expo prebuild` → `./gradlew assembleRelease`
3. APK diunggah sebagai artifact (**Actions › run › Artifacts**, disimpan 30 hari).
4. Pada tag `v*` (mis. `git tag v1.0.0; git push --tags`): ada juga AAB (bila keystore diset) dan GitHub Release otomatis.

### Secrets (Settings › Secrets and variables › Actions)

| Secret | Wajib | Isi |
|---|---|---|
| `GOOGLE_WEB_CLIENT_ID` | untuk backup | Client ID tipe Web |
| `ANDROID_KEYSTORE_BASE64` | untuk rilis | isi `.jks` dalam base64 |
| `ANDROID_KEYSTORE_PASSWORD` | untuk rilis | password keystore |
| `ANDROID_KEY_ALIAS` | untuk rilis | alias kunci |
| `ANDROID_KEY_PASSWORD` | untuk rilis | password kunci |

Tanpa secret keystore, APK tetap dibuild tetapi ditandatangani debug key. Itu cukup untuk uji coba, tidak untuk Play Store.

Membuat keystore dan base64-nya (PowerShell):

```powershell
keytool -genkeypair -v -keystore upload.jks -alias dapin -keyalg RSA -keysize 2048 -validity 10000
```

```powershell
[Convert]::ToBase64String([IO.File]::ReadAllBytes("upload.jks")) | Set-Clipboard
```

Simpan `upload.jks` dan password-nya di tempat aman, **jangan di-commit** (sudah di `.gitignore`). Kehilangan keystore = tidak bisa memperbarui aplikasi di Play Store.

## Design system

Sumber kebenaran visual ada di `design/project/` (README brand book, `tokens.json`, pratinjau komponen & wireframe). `app/src/theme/tokens.ts` adalah salinannya, jadi ubah token di kedua tempat.
