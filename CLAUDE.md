# Dapin Marlena: aturan proyek

Aplikasi pencatatan dana pinjam **khusus piutang** (uang yang saya pinjamkan, dicicil) dengan backup ke Google Drive.
Kode di `app/` (Expo SDK 58, Expo Router, TypeScript). Design system di `design/project/`.
Aturan Expo umum ada di `app/AGENTS.md`; file ini berisi aturan khusus proyek dan menang bila bertentangan.

Sumber kebenaran:

| Hal | Sumber |
|---|---|
| Kebutuhan produk | Dokumen "PRD — Dapin Marlena" |
| Urutan kerja dan fase | Dokumen "Implementation Plan — Dapin Marlena" |
| Warna, tipografi, spacing, komponen, wireframe | `design/project/` (artifact "Dapin Marlena — Design System") |

## 1. Rekayasa

- TypeScript strict. Tidak ada `any`, tidak ada `// @ts-ignore`.
- Layar hanya di `src/app/`. Komponen di `src/components/`, logika data di `src/data/`, akses jaringan di `src/services/`.
- Semua perubahan data lewat `useStore()` (reducer). Layar tidak menulis AsyncStorage langsung.
- Uang disimpan sebagai **bilangan bulat rupiah**. Tidak ada float, tidak ada sen.
- Tanggal disimpan sebagai string ISO `YYYY-MM-DD`. Format tampilan hanya lewat `src/data/format.ts`.
- Aplikasi hanya mencatat piutang. Pinjaman baru selalu `direction: 'lent'`; layar memakai `receivables()` dari `src/data/format.ts`. Jangan menghapus `Direction`/`borrowed` dari tipe: backup lama bisa berisi utang dan harus tetap terbaca.
- Mengubah bentuk `Database`: naikkan `schema`, tambahkan migrasi di `parseDatabase`, jangan hapus field lama tanpa migrasi. Backup lama di Drive harus tetap bisa dipulihkan.
- Tambah dependensi hanya dengan `npx expo install <paket>`. Hindari paket baru bila RN atau Expo sudah menyediakannya.
- Sebelum menyatakan selesai: `npx tsc --noEmit` dan `npx expo export --platform android` lolos. Untuk perubahan dependensi atau config, juga `npx expo-doctor`.

## 2. Design token

- **Dilarang menulis hex, rgb, atau angka ukuran langsung di komponen dan layar.** Pakai `useAppTheme().colors`, `space`, `radius`, `type`, `shadow` dari `src/theme/tokens.ts`.
  - Pengecualian: layar yang selalu gelap (Sambutan) memakai `palette.dark` secara eksplisit.
  - Pengecualian: kotak logo selalu `palette.light.surface` (snow).
- `src/theme/tokens.ts` adalah salinan 1:1 `design/project/tokens.json`. Ubah token di design system dulu, lalu samakan di kode, dalam perubahan yang sama.
- Warna semantik, bukan palet. Pakai `lent`/`borrowed` untuk arah uang, `primary` untuk fill aksi, `primaryText` untuk lava sebagai teks.
- Aturan kontras yang tidak boleh dilanggar:
  - Teks atau ikon di atas `primary` (lava) selalu `onPrimary` (Dark Void). Putih di atas lava dilarang.
  - Lava sebagai teks di tema terang dilarang. Pakai `primaryText` (`#B54C05`).
  - `iconMuted` (Dusty Grey) bukan warna teks.
- Satu aksen: lava hanya untuk aksi utama, piutang, dan posisi aktif. Jangan menambah warna aksen baru.
- Status tanpa kuning atau amber. Jatuh tempo memakai `inverse`.
- Font hanya Urbanist 500/600/700/800 lewat `type.*`. Isi teks minimal berat 500.
- Komponen atau pola baru masuk ke design system (README + preview) sebelum atau bersama kodenya.

## 3. Konten dan bahasa

- Bahasa Indonesia, santai-sopan, kalimat pendek, kata kerja di depan ("Catat pinjaman", "Tandai lunas").
- Sentence case, tanpa tanda seru, tanpa emoji.
- Tulis **utang**, bukan "hutang". Pakai **ingatkan**, bukan "tagih".
- Uang: `Rp 1.250.000`; ringkas `Rp 1,2 jt` hanya di ruang sempit. Sisa piutang bertanda `+` di daftar.
- Pesan error menjelaskan cara memperbaiki ("Melebihi sisa Rp 1.000.000"), bukan kode teknis.
- Piutang tidak pernah hanya warna: selalu warna + ikon (`arrow-down-left`) + kata.

## 4. Aksesibilitas

- Target sentuh minimal 48 dp.
- Setiap `Pressable` punya `accessibilityRole` dan `accessibilityLabel` bila tidak ada teks yang terlihat.
- Teks harus utuh saat diperbesar 1,3× (`AppText` membatasi `maxFontSizeMultiplier`). Nominal memakai `adjustsFontSizeToFit` bila satu baris.
- Kontras teks ≥ 4.5:1 dan border kontrol ≥ 3:1 di **kedua** tema. Cek pasangan warna baru dengan skrip, bukan dengan mata.
- Hormati "Kurangi gerakan" dari sistem untuk animasi.

## 5. Privasi dan keamanan

- Data hanya di HP dan di `appDataFolder` Google Drive pengguna. Tidak ada server, analitik, atau pelacak.
- Scope Google hanya `drive.appdata`. Jangan menambah scope.
- Jangan pernah commit `.env`, `*.jks`, `*.keystore`, Client Secret, atau token. Nilai rahasia hanya di GitHub Secrets dan `.env` lokal.
- Jangan menulis nama, nominal, atau catatan pengguna ke log.

## 6. Git dan CI

- Branch fitur → pull request → CI hijau → merge ke `main`. Rilis dengan tag `vX.Y.Z`.
- Pesan commit dalam bahasa Inggris, bentuk perintah, maksimal 72 karakter di baris pertama.
- Jangan mengubah `package.json` versi `react`/`react-dom` secara manual: keduanya dipin sesuai SDK.
- Workflow `.github/workflows/android.yml` harus tetap bisa jalan tanpa secret keystore (APK debug-signed untuk PR).
- Package id `id.dapin.app` tidak boleh diubah: OAuth Client Android terikat padanya.
