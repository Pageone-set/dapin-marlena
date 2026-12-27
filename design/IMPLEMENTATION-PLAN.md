# Implementation Plan — Dapin Marlena

25 Des 2026 · @Page-Setya

## Ringkasan dan status

Dapin Marlena v1.0 dibangun dalam 5 fase. Fase 0 (fondasi) dan Fase 1 (rebrand) dikerjakan di repo ini. Fase 2–4 adalah sisa pekerjaan sampai rilis Play Store. Sumber kebutuhan: dokumen PRD — Dapin Marlena.

| Area | Status |
| --- | --- |
| Design system (token, tipografi, ikon, wireframe) | Selesai, rebrand ke palet Dapin Marlena |
| Aplikasi: Beranda, Catat, Detail, Cicilan, Kontak, Laporan, Backup | Selesai dan lolos typecheck; belum diuji di perangkat |
| Backup Google Drive | Kode selesai; menunggu OAuth Client ID & SHA-1 |
| CI GitHub Actions (APK/AAB) | Workflow siap; belum pernah jalan karena repo belum di-push |
| Rilis Play Store | Belum mulai |

## Arsitektur aplikasi

*Diagram: Data tinggal di HP, Google Drive hanya salinan backup (arsitektur aplikasi · 6 bagian)*

KODE APLIKASI\
TEMPAT DATA\
Layar dan komponen · src/app, src/components\
Store · Context + useReducer\
Penyimpanan lokal · AsyncStorage, 1 JSON\
Google Sign-In · token scope drive.appdata\
Layanan backup · backup.ts, googleDrive.ts\
Google Drive · appDataFolder pengguna\
salin seluruh data

Layar membaca dan mengubah data lewat Store; Store menyimpan setiap perubahan ke AsyncStorage. Layanan backup menyalin seluruh data ke appDataFolder memakai token Google Sign-In, dan Pulihkan berjalan ke arah sebaliknya setelah validasi skema.

## Stack dan keputusan teknis

| Lapisan | Pilihan | Alasan |
| --- | --- | --- |
| Framework | Expo SDK 58 + React Native 0.88, TypeScript strict | Build tanpa Android Studio, config plugin, satu basis kode Android/iOS |
| Navigasi | Expo Router 58 (file-based, `src/app/`) | Standar Expo; tab + stack + modal |
| State & data | React Context + `useReducer`, AsyncStorage (satu JSON) | Data kecil (< 1 MB), tanpa dependensi state manager |
| UI | Komponen sendiri di `src/components`, token di `src/theme/tokens.ts` | 1:1 dengan design system; tanpa UI kit |
| Font & ikon | Urbanist (`@expo-google-fonts/urbanist`), Lucide (`lucide-react-native`) | Cocok dengan brand; ikon garis konsisten |
| Auth & backup | `@react-native-google-signin/google-signin` v17 + Drive REST v3 (`drive.appdata`) | Tanpa server; data di Drive pengguna |
| Build | `expo prebuild` + Gradle di GitHub Actions, JDK 17 | Gratis, tanpa akun EAS |
| Signing | Config plugin `plugins/withReleaseSigning.js`, keystore dari GitHub Secrets | Keystore tidak pernah masuk repo |

Keputusan yang sengaja ditunda: database SQLite (pindah bila catatan > 2.000), notifikasi lokal (v1.1), kunci biometrik (v1.1).

## Roadmap fase

*Diagram: Rebrand sedang berjalan, rilis setelah tiga gerbang lagi (roadmap · 5 fase, 4 gerbang)*

Fase 0 · Fondasi · Selesai\
Fase 1 · Rebrand · Sedang berjalan\
Fase 2 · Integrasi, uji · Google Cloud, CI\
Fase 3 · Kualitas · Test, a11y, lint\
Fase 4 · Rilis · Play Store v1.0.0\
CI dan typecheck lolos\
Semua layar pakai token baru\
Skenario PRD lolos di HP\
Catat pinjaman 15 detik atau kurang

Setiap fase baru dimulai setelah gerbang di ujung fase sebelumnya terpenuhi. Tanggal belum ditetapkan; urutan fase adalah komitmennya.

## Rincian tugas per fase

**Fase 0 — Fondasi** (selesai)

- [x] Scaffold Expo + Router + TypeScript, struktur `src/app`, `components`, `data`, `services`, `theme`
- [x] Model data, reducer, persistensi AsyncStorage, util Rupiah/tanggal/status
- [x] Semua layar P0 dan P1 (F2–F14), validasi form
- [x] Layanan Google Drive + backup otomatis
- [x] Workflow GitHub Actions + config plugin signing

Kriteria selesai: `tsc --noEmit`, `expo-doctor`, dan `expo export -p android` lolos.

**Fase 1 — Rebrand Dapin Marlena** (sedang berjalan)

- [ ] Token warna baru (Dark Void, Liquid Lava, Gluon/Slate/Dusty Grey, Snow), cek kontras AA
- [ ] Font Urbanist, logo resmi di design system, ikon aplikasi & splash dari logo
- [ ] Wireframe hi-fi baru: Sambutan, Beranda terang & gelap, Catat, Detail, Cicilan, Laporan, Backup
- [ ] Tab bar mengambang gelap, kartu saldo gelap, layar Sambutan (F1)

Kriteria selesai: semua layar memakai token baru, tidak ada hex di komponen, typecheck lolos.

**Fase 2 — Integrasi & uji perangkat**

- [ ] Buat project Google Cloud, OAuth consent, Client ID Web + Android (SHA-1 debug & release)
- [ ] Isi GitHub Secrets, push ke `main`, pastikan CI hijau dan APK terunduh
- [ ] Uji manual di 2 HP Android (Android 10 dan 14): semua skenario PRD
- [ ] Uji backup: cadangkan, hapus aplikasi, pasang ulang, pulihkan

Kriteria selesai: semua skenario PRD lolos di perangkat nyata, tanpa crash.

**Fase 3 — Kualitas**

- [ ] Unit test util `format.ts` dan reducer (Jest)
- [ ] Pasang ESLint (selesaikan konflik peer dependency) dan jalankan di CI
- [ ] Audit aksesibilitas TalkBack + teks besar 1,3×
- [ ] Uji kegunaan 5 orang, ukur waktu catat (target ≤ 15 detik)

**Fase 4 — Rilis**

- [ ] Keystore rilis + Play App Signing, verifikasi OAuth ke status Production
- [ ] Listing Play Store: ikon, screenshot dari wireframe, kebijakan privasi
- [ ] Tag `v1.0.0` → CI membuat AAB + GitHub Release → unggah ke jalur Internal, lalu Production

## Pipeline CI/CD dan rilis

Workflow `.github/workflows/android.yml` berjalan pada push ke `main`, pull request, tag `v*`, dan manual.

1. Checkout, Node 22 (cache npm), JDK 17 Temurin, cache Gradle.
2. `npm ci` → `tsc --noEmit` → `expo-doctor`.
3. Bila secret keystore ada: decode base64 ke `$RUNNER_TEMP/upload.jks`.
4. `expo prebuild -p android` → `./gradlew assembleRelease` (versionCode = nomor run).
5. Pada tag `v*` dengan keystore: `./gradlew bundleRelease` (AAB).
6. Unggah APK/AAB sebagai artifact (30 hari); pada tag, buat GitHub Release otomatis.

| Secret | Dipakai di |
| --- | --- |
| `GOOGLE_WEB_CLIENT_ID` | Bundle JS (login Google) |
| `ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`, `ANDROID_KEY_PASSWORD` | Signing release |

Alur kerja git: branch fitur → pull request (CI wajib hijau) → merge ke `main` → tag `vX.Y.Z` untuk rilis.

## Strategi pengujian

| Lapisan | Alat | Cakupan |
| --- | --- | --- |
| Statis | `tsc --noEmit`, ESLint (Fase 3) | Setiap push di CI |
| Unit | Jest | `format.ts` (Rupiah, tanggal, status, urutan), reducer `store.tsx`, `parseDatabase` |
| Bundling | `expo export -p android` | Import & route valid |
| Manual perangkat | APK dari CI, 2 HP Android | Semua skenario PRD, tema terang/gelap, TalkBack, teks 1,3× |
| Backup | Akun Google penguji | Cadangkan, pulihkan, token kedaluwarsa (401), tanpa internet |
| Kegunaan | 5 responden | Waktu catat pinjaman & cicilan |

## Risiko teknis dan mitigasi

| Risiko | Mitigasi |
| --- | --- |
| Versi action GitHub (`@v5`) atau JDK tidak cocok saat run pertama | Run pertama dipantau; turunkan ke `@v4` atau naikkan JDK sesuai log |
| `DEVELOPER_ERROR` Google Sign-In | Daftarkan SHA-1 setiap keystore; pesan error mengarah ke README |
| Urbanist tidak punya angka tabular | Uji perataan nominal; bila meleset, angka memakai font kedua |
| AsyncStorage melambat di data besar | Batas aman \~2.000 catatan; migrasi ke expo-sqlite bila terlampaui |
| Konflik peer dependency npm (react-dom) | `react-dom` dipin sesuai SDK; `npm ci --dry-run` di CI |
