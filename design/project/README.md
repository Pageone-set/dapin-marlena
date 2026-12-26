# Dapin Marlena — design system

**Dapin Marlena** (Dana Pinjam) adalah aplikasi Android/iOS (React Native) untuk mencatat uang yang **saya pinjamkan** (piutang), mencatat cicilan, mengingatkan jatuh tempo, dan mencadangkan data ke **Google Drive** pengguna.

Karakter visual: **clean, modern, minimalis.** Monokrom gelap-terang dengan satu aksen jingga. Angka adalah tokoh utama, ruang kosong lega, sudut membulat besar seperti logo.

## Logo

Grup aset **Logos**:

- `dapin-marlena-lockup.png`: tanda D+M + wordmark. Pakai di layar Sambutan, materi rilis, dan Play Store.
- `dapin-marlena-mark.png`: tanda saja. Pakai untuk ikon aplikasi, splash, dan header Backup.

Aturan pakai:

- Ruang kosong minimal setinggi kaki "D" di semua sisi.
- Tanda di atas latar terang (`surface`) atau putih saja. Di tema gelap, letakkan di atas kotak `snow` radius 24%, jangan diwarnai ulang.
- Jangan ubah warna, rotasi, bayangan, atau proporsi.

## Palet brand

| Nama | Hex | Peran |
|---|---|---|
| Dark Void | `#151419` | Tinta utama, kartu piutang, tab bar |
| Liquid Lava | `#F56E0F` | Satu-satunya aksen: aksi utama, piutang, tab aktif |
| Gluon Grey | `#1B1B1E` | Kartu di tema gelap |
| Slate Grey | `#262626` | Lapisan terangkat di kartu gelap, garis gelap |
| Dusty Grey | `#878787` | Ikon sekunder, border |
| Snow | `#FBFBFB` | Latar terang, teks di atas gelap |

Komponen **tidak** memakai token palet langsung. Komponen memakai token semantik (`surface`, `ink`, `primary`, `lent`…) yang dipetakan ke palet per tema.

### Aturan kontras (WCAG AA, sudah dicek)

- **Teks di atas Liquid Lava selalu Dark Void** (6.21:1). Putih di atas lava hanya 2.95:1, dilarang.
- **Lava sebagai teks di latar terang dilarang** (2.85:1). Pakai `primary-text` `#B54C05` (5.07:1). Di tema gelap lava aman sebagai teks (6.21:1).
- **Dusty Grey bukan warna teks kecil di latar terang** (3.47:1). Teks sekunder pakai `ink-muted` `#5F5F66` (terang) / `#A6A6AB` (gelap).
- Semua pasangan teks token ≥ 4.5:1, border kontrol ≥ 3:1, di kedua tema.

## Prinsip

1. **Satu aksen.** Lava muncul sedikit dan berarti sesuatu: aksi utama, piutang, atau posisi aktif. Bila semua jingga, tidak ada yang penting.
2. **Monokrom dulu.** Hirarki dibangun dari ukuran, ketebalan, dan terang-gelap, bukan dari banyak warna.
3. **Angka dulu.** Setiap layar menjawab "berapa, ke siapa, kapan" dalam satu pandangan. Nominal besar, tebal, rata kanan di daftar.
4. **Hanya piutang.** Aplikasi mencatat uang yang dipinjamkan saja. Piutang = `lent` (lava) + `arrow-down-left` + kata "Piutang"; warna tidak pernah berdiri sendiri. Token `borrowed` tetap ada untuk catatan utang dari backup lama, tetapi tidak dipakai di layar baru.
5. **Satu aksi utama per layar.** FAB Catat di Beranda, Simpan di form, Catat pembayaran di Detail.

## Suara & bahasa

- Bahasa Indonesia santai-sopan, kalimat pendek, kata kerja di depan: "Catat pinjaman", "Tandai lunas", "Cadangkan sekarang".
- Sentence case, tanpa tanda seru, tanpa emoji. Tulis **utang** (baku), bukan "hutang". Pakai "ingatkan", bukan "tagih".
- Uang: `Rp 1.250.000`. Ringkas hanya di ruang sempit: `Rp 1,2 jt`.
- Tanggal: `12 Jan 2027`. Bila ≤ 7 hari pakai bentuk relatif: "3 hari lagi", "Terlambat 2 hari".

## Fondasi visual

### Warna semantik

- Latar: `surface` (Snow / Dark Void). Kartu: `surface-raised` (putih / Gluon Grey) dengan `shadow-1` di tema terang saja.
- **Kartu hero & tab bar**: `inverse` (Dark Void / Slate Grey), teks `on-inverse`. Kartu gelap di atas latar terang adalah ciri khas brand.
- Status: **Berjalan** `surface-sunken` + `ink-muted` · **Jatuh tempo** `inverse` + `on-inverse` · **Terlambat** `danger-soft` + `danger` · **Lunas** `success-soft` + `success`. Tanpa kuning atau amber, supaya tidak bersaing dengan lava.

### Tipografi

Satu keluarga: **Urbanist** (Google Fonts, OFL). Geometris dan membulat, senada dengan wordmark. Di React Native dimuat lewat `@expo-google-fonts/urbanist` (500, 600, 700). Teks isi memakai berat 500 karena Urbanist 400 terlalu tipis di layar ponsel.

| Peran | Token | Ukuran/Line | Berat |
|---|---|---|---|
| Input nominal | `amount-display` | 40/44 | 700 |
| Hero piutang | `amount-hero` | 36/40 | 700 |
| Sisa pinjaman | `amount-lg` | 28/34 | 700 |
| Judul layar utama | `title-lg` | 28/34 | 700 |
| Judul app bar / sheet | `title` | 20/26 | 700 |
| Section, nama kontak | `subtitle` | 17/24 | 600 |
| Nominal di daftar | `amount` | 17/24 | 700 |
| Isi | `body` | 16/24 | 500 |
| Label tombol | `body-strong` | 16/24 | 700 |
| Metadata | `caption` | 13/18 | 600 |
| Label kecil | `overline` | 11/16 | 700, UPPERCASE, +8% |

Aturan: paling banyak 3 ukuran per kartu. Nominal memakai `fontVariant: ['tabular-nums']`. Teks harus tetap utuh saat diperbesar 1,3× (Dynamic Type).

### Spacing, radius, elevasi

Grid **4 pt**: `space-1` 4 · `space-2` 8 · `space-3` 12 · `space-4` 16 · `space-5` 20 · `space-6` 24 · `space-8` 32 · `space-12` 48.

- Gutter layar `space-5` (20). Padding kartu `space-5`, kartu hero `space-6`.
- Antar kartu `space-3`, antar section `space-6`. Target sentuh minimal `space-12` (48 dp).
- Radius: `radius-sm` 10 (badge, chip) · `radius-md` 16 (tombol, input, baris) · `radius-lg` 24 (kartu, sheet) · `radius-pill` (tab bar, FAB, avatar, segmented).
- Elevasi: `shadow-1` untuk kartu terang dan `shadow-2` untuk tab bar mengambang, FAB, dan sheet. Tema gelap tanpa bayangan.

### Gerak

150 ms (tekan, skala 0.97), 220 ms (sheet), easing standar. Angka tidak dianimasikan berjalan. "Kurangi gerakan" dari sistem dihormati.


### Data kontak

Satu peminjam bisa punya beberapa nomor telepon (maksimal 5) dan satu dokumen identitas. Data dikunci dengan nama kontak, jadi semua pinjaman atas nama yang sama memakai data yang sama.

- **Nomor telepon**: `TextField` dengan ikon `phone`, keyboard telepon, validasi 8–15 angka. Tiap baris punya tombol hapus 48 dp; "Tambah nomor" (`primary-text`, ikon `plus`) di bawahnya.
- **Dokumen identitas**: chip pil KTP / SIM / Paspor / Lainnya (aktif `inverse`), nomor dokumen (KTP: NIK 16 angka, ikon `id-card`), foto dari galeri dengan pola yang sama dengan bukti pembayaran.
- **Form Catat pinjaman**: nomor telepon langsung di bawah nama; identitas di bagian lipat "Dokumen identitas (opsional)".
- **Kartu Kontak di Detail**: nomor dengan tombol bulat Telepon (`phone`) dan WhatsApp (`message-circle`) di atas `surface-sunken`; identitas dengan thumbnail foto. Ingatkan membuka WhatsApp nomor pertama bila ada.

### Bukti pembayaran

Pembayaran boleh punya satu foto bukti, biasanya screenshot transfer yang dikirim lewat WhatsApp.

- **Sheet Catat pembayaran**: baris `Lampirkan bukti (opsional)` di bawah catatan, garis putus-putus `line-strong`, ikon `image-plus`. Membuka galeri, bukan kamera. Setelah dipilih: thumbnail 48 dp radius `radius-sm` di atas `surface-sunken`, tautan "Ganti foto" (`primary-text`) dan tombol hapus 48 dp.
- **Riwayat pembayaran di Detail**: thumbnail 32 dp menggantikan ikon `receipt`, keterangan "· Ada bukti". Ketuk untuk layar penuh (Hapus bukti, Ganti foto). Tanpa bukti: ikon `image-plus` di kanan; ketuk untuk melampirkan.
- Foto disalin ke folder aplikasi dan ikut dicadangkan ke appDataFolder Google Drive sebagai file `proof-<nama>`.

## Ikonografi

Pustaka **Lucide** (`lucide-react-native`). Garis 2 px, ujung bulat, grid 24, cocok dengan sudut membulat logo. Ukuran 24 di navigasi, 20 di tombol dan baris, 16 di badge. Warna mengikuti teks di sebelahnya. Ikon piutang memakai `lent`.

| Makna | Lucide |
|---|---|
| Piutang | `arrow-down-left` |
| Terlambat (nominal) | `clock` |
| Beranda / Kontak / Laporan / Pengaturan | `house` / `users` / `chart-pie` / `settings` |
| Catat | `plus` |
| Pembayaran | `receipt` |
| Jatuh tempo / Terlambat / Lunas | `calendar-clock` / `triangle-alert` / `circle-check` |
| Backup / Pulihkan | `cloud-upload` / `cloud-download` |
| Cari / Ingatkan / Hapus | `search` / `send` / `trash-2` |

## Pola layout

- **Tab bar mengambang**: pil `inverse` 64 dp, inset `space-5` dari tepi dan bawah. Tab aktif berupa lingkaran lava dengan ikon `on-primary`, tab lain ikon `on-inverse-muted`.
- **FAB**: lingkaran 56 dp lava di atas tab bar, ikon `plus` Dark Void.
- **Kartu hero**: `inverse`, radius 24. Piutang berjalan `amount-hero` `on-inverse`, chip pinjaman aktif lava, dua sel `inverse-raised`: minggu ini (uang masuk 7 hari terakhir) dan terlambat.
- **Baris pinjaman**: kartu `surface-raised` radius 16, avatar inisial 44, nominal kanan, badge status di bawahnya.

## Arsitektur informasi

Tab: **Beranda · Kontak · Laporan · Pengaturan**. Alur: Sambutan (sekali) → Beranda → Catat pinjaman (modal) / Detail → Catat pembayaran (sheet) → Lunas. Pengaturan → Backup Google Drive. Wireframe tiap layar ada di grup **Wireframes**.

## Pemetaan ke kode

`app/src/theme/tokens.ts` adalah salinan 1:1 token semantik di sini (camelCase: `surface-raised` → `surfaceRaised`). Komponen RN: `Button`, `AppText`, `StatusBadge`, `LoanCard`, `SummaryCard`, `TextField`, `MoneyField`, `SegmentedControl`, `FloatingTabBar`, `Fab`, `EmptyState`.
