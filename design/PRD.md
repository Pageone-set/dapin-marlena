# PRD — Dapin Marlena

25 Des 2026 · @Page-Setya

## Ringkasan

Dapin Marlena (Dana Pinjam) adalah aplikasi Android (React Native, siap iOS) untuk mencatat uang yang **saya pinjamkan** (piutang), mencatat cicilannya, mengingatkan jatuh tempo, dan mencadangkan data ke Google Drive milik pengguna. Aplikasi hanya mencatat piutang; utang (uang yang saya pinjam) tidak dicatat. Rilis pertama (v1.0) menargetkan pencatatan pribadi, offline-first, tanpa server dan tanpa akun selain Google untuk backup.

**Masalah.** Pinjam-meminjam antar teman, keluarga, dan koperasi biasanya dicatat di ingatan, chat, atau catatan HP. Akibatnya nominal terlupa, cicilan tidak terlacak, jatuh tempo terlewat, dan data hilang saat ganti HP. Spreadsheet terlalu kaku untuk dipakai sehari-hari di ponsel.

**Solusi.** Satu layar yang menjawab “berapa, ke siapa, kapan”, pencatatan pinjaman dalam kurang dari 15 detik, sisa pinjaman yang dihitung otomatis dari cicilan, dan backup harian ke folder tersembunyi di Google Drive pengguna.

## Tujuan, non-tujuan, dan metrik sukses

Tujuan v1.0:

1. Pengguna tahu total piutang berjalan, uang yang masuk minggu ini, dan nominal yang terlambat dalam satu pandangan saat membuka aplikasi.
2. Mencatat pinjaman baru dan cicilan cepat, dengan validasi yang mencegah salah input.
3. Tidak ada data hilang saat HP rusak atau diganti, berkat backup Google Drive.
4. Tampilan clean, modern, minimalis sesuai brand Dapin Marlena (Dark Void + Liquid Lava), nyaman di tema terang dan gelap.

Non-tujuan v1.0: pencatatan utang (uang yang saya pinjam), sinkron multi-perangkat real-time, berbagi catatan dengan peminjam, denda keterlambatan otomatis, bunga berbunga, multi-mata uang, notifikasi push terjadwal (masuk v1.1), dan versi web.

| Metrik | Target | Cara ukur |
| --- | --- | --- |
| Waktu catat pinjaman baru | ≤ 15 detik (median) | Uji kegunaan 5 orang |
| Waktu catat cicilan | ≤ 8 detik | Uji kegunaan |
| Pengguna aktif yang mengaktifkan backup | ≥ 60% | Survei pengguna beta |
| Crash-free sessions | ≥ 99,5% | Laporan Play Console |
| Kontras teks WCAG AA | 100% pasangan token | Skrip cek kontras design system |
| Ukuran APK | ≤ 40 MB | Artifact GitHub Actions |

## Persona dan skenario

| Persona | Konteks | Kebutuhan utama |
| --- | --- | --- |
| Pemberi pinjaman informal (karyawan 25–45 th) | Sering meminjamkan ke teman/keluarga, 3–10 catatan aktif | Tahu siapa belum mengembalikan, mengingatkan tanpa canggung |
| Pemberi pinjaman cicilan mingguan | Meminjamkan ke beberapa orang sekaligus, dikembalikan per minggu dengan jasa | Melihat siapa yang terlambat cicilan minggu ini dan berapa kekurangannya |
| Pengelola dana keluarga | Meminjamkan dana keluarga ke kerabat | Sisa piutang dan riwayat per orang |

Skenario utama:

1. **Meminjamkan dengan cicilan.** Rina meminjamkan Rp 1.000.000 ke Budi, dikembalikan Rp 300.000 per minggu selama 4 minggu. Ia tekan Catat, ketik nama dan nominal. Cara bayar sudah Dicicil mingguan dan aplikasi menyarankan Rp 300.000 × 4 (jasa 20%); ringkasan menampilkan total Rp 1.200.000 dan tanggal selesai. Simpan. Untuk pinjaman Rp 500.000 sarannya Rp 150.000 × 4; nominal, jumlah kali, frekuensi, dan jasa bisa diubah.
2. **Menerima cicilan.** Seminggu kemudian Budi mentransfer cicilan. Rina membuka Detail, tekan Bayar cicilan ke-1; nominal sudah terisi Rp 300.000. Simpan. Jadwal menandai cicilan ke-1 Lunas, sisa menjadi Rp 900.000, dan status pindah ke cicilan ke-2.
3. **Mengingatkan.** Dua hari sebelum jatuh tempo, badge “2 hari lagi” muncul di Beranda. Rina menekan Ingatkan dan mengirim pesan sopan lewat WhatsApp.
4. **Ganti HP.** Rina memasang aplikasi di HP baru, masuk Google di Pengaturan › Backup, lalu Pulihkan. Semua catatan kembali.

## Alur pengguna utama

*Diagram: Semua alur berangkat dari Beranda (alur pengguna utama · 9 layar)*

Sambutan\
Beranda\
Catat pinjaman\
Pengaturan\
Detail pinjaman\
Catat pembayaran\
Status Lunas\
Backup Drive · Cadangkan, Pulihkan\
Ingatkan · Pesan sopan via share\
Mulai\
Catat\
Simpan\
ketuk pinjaman\
tab Pengaturan\
sisa Rp 0

Beranda adalah pusat: dari sana pengguna mencatat pinjaman, membuka detail untuk mencatat cicilan atau mengingatkan, dan masuk Pengaturan untuk backup. Pinjaman otomatis berstatus Lunas saat sisanya Rp 0.

## Kebutuhan fungsional

P0 = wajib di v1.0, P1 = v1.0 bila sempat, P2 = v1.1 ke atas.

| ID | Fitur | Kebutuhan | Prioritas |
| --- | --- | --- | --- |
| F1 | Sambutan | Layar pertama dengan logo, tiga poin manfaat, tombol Mulai; tampil sekali | P0 |
| F2 | Beranda | Kartu piutang berjalan (sisa semua piutang aktif), jumlah pinjaman aktif, grafik uang masuk 7 hari, sel Minggu ini (uang masuk) dan Terlambat (cicilan lewat tanggal yang belum dibayar) | P0 |
| F3 | Beranda | Filter Semua/Jatuh tempo/Terlambat, pencarian nama/catatan, urutan terlambat → jatuh tempo → berjalan | P0 |
| F4 | Catat pinjaman | Kontak (penerima pinjaman) dengan saran nama, nominal berformat titik ribuan, tanggal, catatan; tanpa pilihan arah karena selalu piutang. Cara bayar: **Dicicil** (default mingguan; frekuensi mingguan/2 mingguan/bulanan, jumlah kali 1–52, nominal cicilan disarankan (pokok + jasa 20%) ÷ 4 dibulatkan ke ribuan dan bisa diubah, jasa bebas 0–100% (ketik angka atau tombol −/+ per 5%, default 20%), tanggal cicilan pertama, ringkasan total/jasa/selesai) atau **Sekaligus** (jatuh tempo opsional + pintasan) | P0 |
| F5 | Validasi | Nominal > 0, nama wajib, jatuh tempo ≥ tanggal pinjam, pesan error berisi solusi | P0 |
| F6 | Detail | Sisa, progress, info, riwayat pembayaran; ubah, tandai lunas, batalkan lunas, hapus dengan konfirmasi | P0 |
| F7 | Cicilan | Jadwal cicilan di Detail (Lunas, Kurang Rp X, Terlambat, Hari ini/Besok, tanggal). Bayar lewat bottom sheet: nominal awal = kekurangan cicilan berikutnya, pintasan 1 cicilan/2 cicilan/Lunasi (pinjaman sekaligus: 25%/50%/Lunasi), tidak boleh melebihi sisa; pembayaran dialokasikan berurutan; hapus pembayaran. **Bukti pembayaran**: lampirkan satu foto dari galeri (screenshot transfer yang dikirim lewat WhatsApp), lihat layar penuh, ganti, atau hapus; bisa ditambahkan ke pembayaran lama dengan mengetuk barisnya | P0 |
| F8 | Status | Berjalan, Jatuh tempo (≤ 7 hari; pinjaman dicicil ≤ 2 hari sebelum cicilan berikutnya), Terlambat (cicilan atau jatuh tempo lewat), Lunas — dihitung otomatis | P0 |
| F9 | Ingatkan | Teks sopan otomatis lewat share sheet (WhatsApp dll.) | P0 |
| F10 | Kontak | Sisa piutang per orang (atau Lunas), daftar pinjaman per orang. **Data kontak**: beberapa nomor telepon (maksimal 5, validasi 8–15 angka) dan dokumen identitas (KTP/SIM/Paspor/Lainnya, nomor dengan NIK 16 angka untuk KTP, foto dari galeri); diisi di form Catat atau layar Data kontak; di Detail ada tombol Telepon dan WhatsApp, dan Ingatkan langsung membuka WhatsApp nomor pertama | P1 |
| F11 | Laporan | Piutang: belum kembali, sudah kembali, total jasa, jumlah per status | P1 |
| F12 | Backup | Masuk Google, Cadangkan sekarang, Pulihkan dengan konfirmasi, status terakhir | P0 |
| F13 | Backup otomatis | Saat aplikasi dibuka bila > 24 jam, bisa dimatikan; banner bila > 7 hari atau gagal | P0 |
| F14 | Tema | Terang/gelap mengikuti sistem | P0 |
| F15 | Pengingat | Notifikasi lokal H-1 dan hari jatuh tempo | P2 |
| F16 | Ekspor | Ekspor CSV untuk spreadsheet | P2 |
| F17 | Kunci aplikasi | PIN/biometrik | P2 |

## Kebutuhan non-fungsional

| Area | Kebutuhan |
| --- | --- |
| Privasi | Data hanya di perangkat dan Drive pengguna; tidak ada server, analitik pihak ketiga, atau iklan. Scope Google hanya `drive.appdata` |
| Offline | Semua fitur kecuali backup berjalan tanpa internet; penyimpanan lokal AsyncStorage |
| Aksesibilitas | Kontras WCAG AA di kedua tema; target sentuh ≥ 48 dp; label pembaca layar pada ikon; arah uang selalu ikon + teks, tidak hanya warna; teks membesar hingga 1,3× tanpa terpotong |
| Performa | Cold start ≤ 2 detik di HP kelas menengah; daftar 500 pinjaman tetap 60 fps |
| Kualitas data | Backup divalidasi skema sebelum menimpa data lokal; nominal disimpan sebagai bilangan bulat rupiah |
| Platform | Android 8+ (minSdk bawaan Expo SDK 58); iOS menyusul, kode sudah lintas platform |
| Bahasa | Bahasa Indonesia, format Rp 1.250.000 dan 12 Jan 2027 |
| Brand | Palet Dapin Marlena: Dark Void #151419, Liquid Lava #F56E0F, Gluon Grey #1B1B1E, Slate Grey #262626, Dusty Grey #878787, Snow #FBFBFB |

## Model data dan backup Google Drive

Satu dokumen JSON `Database` (skema versi 2; versi 2 menambah `contacts`, backup versi 1 dimigrasi otomatis) disimpan lokal dan dicadangkan utuh sebagai `dapin-backup.json` di appDataFolder Google Drive.

| Entitas | Field |
| --- | --- |
| Loan | id, direction (selalu `lent` = piutang; `borrowed` hanya ada di backup lama, tetap disimpan tapi tidak ditampilkan), contactName, principal (pokok, rupiah bulat), date, dueDate?, plan? (`amount`, `count`, `interval` week/twoWeeks/month, `firstDue`), note?, payments\[\], settledAt?, createdAt, updatedAt |
| Payment | id, amount, date, note?, proof? (nama file foto bukti di folder `proofs/` aplikasi) |
| Meta | lastBackupAt?, lastBackupError?, autoBackup, onboarded |

Aturan turunan: total kembali = plan.amount × plan.count bila dicicil, selain itu principal; jasa = total kembali − principal; sisa = total kembali − jumlah pembayaran (0 bila settledAt diisi). Jadwal cicilan dan status dihitung saat tampil, tidak disimpan. `plan` opsional, jadi backup lama tetap terbaca. Kontak: `contacts[nama]` = phones\[\], idType? (ktp/sim/passport/other), idNumber?, idPhoto? (file di `proofs/`, ikut backup sebagai `proof-<nama>`), updatedAt; dikunci dengan nama kontak yang di-trim.

Alur backup: masuk Google (scope `drive.appdata`) → cari file → buat (POST multipart) atau timpa (PATCH) → upload foto bukti yang belum ada sebagai file `proof-<nama>` (upload resumable) dan hapus foto yang tidak lagi dipakai → simpan waktu backup di Meta. Pulihkan: unduh → validasi skema → dialog konfirmasi berisi jumlah catatan lokal vs backup → ganti data lokal → unduh foto bukti yang belum ada di HP. Token akses diperbarui otomatis sekali bila Drive membalas 401.

## Risiko, asumsi, dan pertanyaan terbuka

| Risiko | Dampak | Mitigasi |
| --- | --- | --- |
| SHA-1 / Client ID salah sehingga login Google gagal | Backup tidak bisa dipakai | Pesan error jelas + panduan di README; uji di APK hasil CI |
| Pengguna memulihkan backup lama dan menimpa data baru | Data terbaru hilang | Dialog konfirmasi menampilkan tanggal & jumlah catatan |
| Aplikasi Google masih status Testing | Hanya akun penguji bisa login | Ajukan verifikasi OAuth sebelum rilis publik |
| Keystore rilis hilang | Tidak bisa update di Play Store | Simpan keystore + password di pengelola rahasia; Play App Signing |
| Data sensitif di HP tanpa kunci | Privasi | Kunci PIN/biometrik di v1.1 (F17) |

Asumsi: satu pengguna per perangkat; jasa disepakati di awal sebagai selisih total cicilan dan pokok (tidak dihitung harian); mata uang Rupiah.

Pertanyaan terbuka:

- [ ] Apakah perlu kategori/label pinjaman (keluarga, kerja, koperasi)?
- [ ] Apakah backup perlu menyimpan beberapa versi (riwayat), bukan satu file?
- [ ] Target rilis Play Store dan nama paket final (`id.dapin.app` sementara)?
