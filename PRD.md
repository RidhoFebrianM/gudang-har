# PRD — Aplikasi Gudang HAR · PLN Indonesia Power

Versi 1.0 · 13 Oktober 2026

Dokumen ini adalah satu-satunya acuan untuk membangun aplikasi. Isinya kebutuhan produk, model data, dan spesifikasi tampilan yang sudah dirancang dalam mockup. Baca seluruhnya sebelum menulis kode.

---

## 0. Instruksi untuk Claude Code

1. **Jangan langsung coding.** Baca dokumen ini, lalu susun rencana: struktur folder, skema database, daftar layar/komponen, dan urutan pengerjaan. Tunggu persetujuan sebelum mulai.
2. **Kerjakan bertahap** sesuai bagian 11. Setiap tahap harus bisa dijalankan dan dicoba di HP sebelum lanjut ke tahap berikutnya.
3. **Buat `CLAUDE.md`** di root project. Isinya ringkasan aturan penting dari dokumen ini, terutama bagian 8 (desain) dan 6 (aturan data), supaya konsisten di sesi berikutnya.
4. **Ikuti spesifikasi tampilan di bagian 8 dan 9 secara persis.** Jangan mengganti warna, font, atau pola komponen dengan selera sendiri. Kalau ada yang tidak jelas, tanyakan dulu.
5. **Database dimulai kosong.** Jangan membuat seed atau data contoh barang. Data contoh di bagian 9 hanya ilustrasi mockup.
6. **Logo:** pakai file resmi di `public/logo-pln-ip.svg` (atau `.png`). Jangan menggambar ulang logo. Kalau file belum ada, buat placeholder bergaris putus-putus dengan teks "LOGO PLN IP" dan beri tahu saya.
7. Bahasa antarmuka: **Bahasa Indonesia**. Bahasa kode (nama variabel, fungsi): bebas, tapi konsisten.

---

## 1. Ringkasan

Aplikasi Gudang HAR adalah web app mobile-first untuk mencatat barang masuk, barang keluar, dan stok gudang tim HAR (Pemeliharaan) PLN Indonesia Power. Aplikasi hanya punya tiga menu: **Transaksi**, **Daftar Barang**, dan **Laporan**, ditambah layar login.

**Masalah.** Teknisi HAR bekerja di lapangan dan mengambil barang dari gudang di sela pekerjaan pemeliharaan. Pencatatan yang rumit atau harus dilakukan di depan komputer membuat transaksi sering tidak tercatat, sehingga stok di catatan berbeda dengan stok fisik.

**Solusi.** Aplikasi yang bisa dibuka dari HP, dengan alur pencatatan sesingkat mungkin. Data barang mulai kosong dan diisi sendiri oleh orang lapangan, sehingga daftar barang sesuai dengan kondisi gudang yang sebenarnya.

---

## 2. Tujuan dan ukuran keberhasilan

Tujuan utama: setiap barang yang keluar-masuk gudang tercatat saat itu juga, dari HP, tanpa pelatihan khusus.

**Tujuan**
- Pencatatan satu transaksi selesai dalam kurang dari 30 detik.
- Stok di aplikasi selalu bisa dicocokkan dengan stok fisik.
- Laporan barang masuk dan keluar per periode bisa diambil tanpa rekap manual.

**Bukan tujuan (versi pertama)**
- Pengadaan / purchase order, harga barang, nilai aset.
- Integrasi dengan sistem lain (SAP, Maximo, dan sejenisnya).
- Scan barcode / QR (kandidat versi berikutnya).
- Hak akses bertingkat yang rumit.
- Aplikasi native di Play Store.

**Ukuran keberhasilan**

| Metrik | Target |
| --- | --- |
| Waktu input 1 transaksi | < 30 detik |
| Teknisi yang bisa memakai tanpa dilatih | ≥ 90% |
| Selisih stok aplikasi vs fisik saat stock opname | Turun dibanding pencatatan lama |
| Waktu menyiapkan laporan bulanan | < 5 menit |

---

## 3. Pengguna dan konteks lapangan

Pengguna utama adalah teknisi HAR yang mencatat dari HP di area pembangkit, bukan staf administrasi di depan komputer.

| Pengguna | Kebutuhan utama | Perangkat |
| --- | --- | --- |
| Teknisi HAR (lapangan) | Catat barang keluar/masuk dengan cepat, cek stok | HP Android |
| Pengelola gudang / koordinator HAR | Tambah dan rapikan daftar barang, cek stok menipis | HP, kadang laptop |
| Supervisor / atasan | Ambil laporan masuk-keluar per periode | Laptop atau HP |

**Kondisi lapangan yang menentukan desain**
- Sinyal lemah atau putus-putus di area pembangkit.
- Layar dibaca di bawah sinar matahari langsung.
- Tangan kotor atau memakai sarung tangan, sehingga tombol harus besar.
- Waktu terbatas: input dilakukan di sela pekerjaan, sering dengan satu tangan.
- Tingkat keakraban dengan aplikasi bervariasi, sehingga istilah harus sehari-hari, bukan istilah IT.

---

## 4. Lingkup fitur

Navigasi utama: bottom navigation dengan 3 menu (Transaksi, Daftar Barang, Laporan). **Transaksi adalah layar pertama setelah login** karena paling sering dipakai.

### 4.1 Transaksi
- Toggle besar **Masuk / Keluar** di bagian atas form. Default: Keluar.
- Cari dan pilih barang berdasarkan nama atau kode. Stok saat ini langsung tampil begitu barang dipilih.
- Input jumlah dengan keyboard numerik dan tombol − / + besar. Satuan barang tampil di samping angka.
- Di bawah jumlah tampil info "Sisa setelah keluar: X" atau "Stok setelah masuk: X".
- Tanggal otomatis hari ini, bisa diubah.
- Keterangan opsional: no. WO, peralatan/unit tujuan, atau catatan bebas.
- Petugas tercatat otomatis dari akun yang login.
- Barang keluar ditolak jika melebihi stok, dengan pesan yang jelas ("Melebihi stok. Tersedia hanya 14 pcs.").
- Setelah simpan: konfirmasi sukses, form kembali kosong, siap input berikutnya.
- Daftar 5–10 transaksi terakhir di bawah form, supaya salah input cepat terlihat.

### 4.2 Daftar Barang
- Daftar barang dengan nama, kode, rak, stok saat ini, dan status; bisa dicari.
- Filter cepat: Semua · Perlu restok (menipis + habis) · Habis, masing-masing dengan jumlahnya.
- Tambah barang: kode, nama, satuan (pcs, meter, liter, set, roll, kg, dan lainnya), lokasi rak (opsional), stok minimum (opsional), stok awal (opsional; dicatat sebagai transaksi masuk berketerangan "Stok awal").
- Edit data barang. Stok tidak bisa diedit; stok hanya berubah lewat transaksi.
- Status stok: **Aman**, **Menipis** (≤ stok minimum), **Habis** (0).
- Detail barang: data barang, stok besar, tombol "Catat keluar" / "Catat masuk" (membuka form Transaksi dengan barang sudah terpilih), dan riwayat transaksi barang itu.
- Saat masih kosong: tampilan kosong yang menjelaskan langkah pertama dan tombol **Tambah barang pertama**.

### 4.3 Laporan
- Filter periode: Hari ini · Minggu ini · Bulan ini (default) · Pilih tanggal (rentang sendiri). Rentang tanggal aktif ditampilkan di bawah filter.
- Ringkasan: jumlah transaksi masuk dan jumlah transaksi keluar pada periode itu.
- Peringatan jumlah barang perlu restok/habis, bisa diketuk menuju Daftar Barang (filter Perlu restok).
- Filter jenis: Semua · Masuk · Keluar.
- Daftar transaksi: barang, tanggal, petugas, jumlah + satuan (tanda − untuk keluar, + untuk masuk).
- Export ke **Excel (.xlsx)** dan **PDF**, dengan kop logo PLN Indonesia Power, nama unit, dan periode laporan. Isi export sama dengan yang tampil di layar.

### 4.4 Login dan akun
- Login dengan NIP/username dan password, dengan tombol "Lihat" untuk menampilkan password.
- Data pengguna: nama, NIP, unit/bidang.
- Akun dibuat oleh admin (tidak ada pendaftaran bebas). Teks bantuan di layar login: "Akun dibuat oleh admin gudang. Lupa password atau belum punya akun? Hubungi admin di unit Anda."
- Sesi tetap login di HP supaya tidak perlu login berulang di lapangan.
- Tombol akun di header membuka info akun dan tombol keluar (logout).

---

## 5. User stories dan kriteria penerimaan

Setiap story dianggap selesai hanya jika semua kriteria terpenuhi di layar HP lebar 360–430 px.

| ID | Sebagai | Saya ingin | Kriteria penerimaan |
| --- | --- | --- | --- |
| US-01 | Teknisi | Mencatat barang keluar | Selesai dalam ≤ 4 ketukan setelah barang ditemukan; stok berkurang sesuai jumlah; petugas dan waktu tercatat otomatis |
| US-02 | Teknisi | Mencatat barang masuk | Stok bertambah sesuai jumlah; transaksi muncul di daftar terakhir |
| US-03 | Teknisi | Tidak bisa mengeluarkan barang melebihi stok | Simpan ditolak; pesan menyebut stok tersedia dan satuannya |
| US-04 | Teknisi | Menemukan barang dengan cepat | Pencarian dengan sebagian nama atau kode; hasil muncul saat mengetik |
| US-05 | Pengelola gudang | Menambah barang baru | Kode tidak boleh duplikat; satuan wajib; barang langsung muncul di daftar |
| US-06 | Pengelola gudang | Melihat barang yang stoknya menipis | Barang ≤ stok minimum ditandai warna dan teks; bisa difilter |
| US-07 | Pengelola gudang | Melihat riwayat satu barang | Detail barang menampilkan semua transaksinya, terbaru di atas |
| US-08 | Supervisor | Mengambil laporan bulanan | Filter Bulan ini menampilkan ringkasan dan daftar; export Excel dan PDF berhasil diunduh |
| US-09 | Pengguna baru | Memahami aplikasi yang masih kosong | Setiap menu tanpa data menampilkan penjelasan singkat dan tombol aksi pertama |
| US-10 | Teknisi | Tetap tahu status saat sinyal buruk | Ada indikator memuat; jika gagal, pesan jelas dan isi form tidak hilang |

---

## 6. Model data

Tiga tabel utama: `pengguna`, `barang`, `transaksi`. Database dimulai kosong.

**pengguna**

| Kolom | Tipe | Keterangan |
| --- | --- | --- |
| id | uuid | Kunci utama |
| nip | teks, unik | Dipakai untuk login |
| nama | teks | Ditampilkan di transaksi dan laporan |
| unit | teks | Unit/bidang kerja |
| aktif | boolean | Akun nonaktif tidak bisa login |

**barang**

| Kolom | Tipe | Keterangan |
| --- | --- | --- |
| id | uuid | Kunci utama |
| kode | teks, unik | Kode barang, diisi pengguna |
| nama | teks | Nama barang |
| satuan | teks | pcs, meter, liter, set, roll, kg, dan lainnya |
| lokasi_rak | teks, opsional | Lokasi penyimpanan |
| stok_minimum | angka, opsional | Batas penanda Menipis |
| aktif | boolean | Barang nonaktif disembunyikan dari pencarian transaksi |
| dibuat_oleh, dibuat_pada | relasi, waktu | Jejak siapa yang menambahkan |

**transaksi**

| Kolom | Tipe | Keterangan |
| --- | --- | --- |
| id | uuid | Kunci utama |
| barang_id | relasi ke barang | Wajib |
| jenis | `masuk` / `keluar` | Wajib |
| jumlah | angka > 0 | Boleh desimal untuk meter/liter/kg |
| tanggal | tanggal | Default hari ini |
| keterangan | teks, opsional | No. WO, peralatan tujuan, catatan |
| petugas_id | relasi ke pengguna | Diisi otomatis dari sesi |
| dibuat_pada | waktu | Waktu server |

**Aturan data**
- Stok = total masuk − total keluar per barang (lewat view atau fungsi database). Tidak ada kolom stok yang diedit manual.
- Validasi stok untuk transaksi keluar dilakukan di database dalam satu transaksi (atomik), supaya dua orang yang input bersamaan tidak membuat stok minus.
- Transaksi tidak bisa dihapus. Koreksi dilakukan dengan transaksi pembalik yang diberi keterangan.
- Barang yang sudah punya transaksi tidak bisa dihapus, hanya dinonaktifkan.
- Status stok: `habis` jika stok = 0; `menipis` jika stok_minimum diisi dan stok ≤ stok_minimum; selain itu `aman`.

---

## 7. Kebutuhan non-fungsional dan teknis

| Aspek | Kebutuhan |
| --- | --- |
| Platform | Web app mobile-first, PWA (bisa di-install ke home screen Android) |
| Stack | Next.js (App Router), TypeScript, Tailwind CSS, Supabase (Postgres + Auth) |
| Bahasa UI | Bahasa Indonesia; format tanggal dan angka Indonesia (13/10/2026, 3,5) |
| Performa | Halaman utama tampil < 3 detik di jaringan 3G; bundle JavaScript seminimal mungkin |
| Sinyal lemah | Indikator memuat, pesan gagal yang jelas, isi form tidak hilang saat gagal kirim |
| Keamanan | Login wajib; Row Level Security aktif; password tidak disimpan sebagai teks biasa |
| Integritas data | Validasi stok di database; transaksi tidak bisa dihapus; jejak petugas dan waktu |
| Export | .xlsx dan PDF dibuat dari data yang sama dengan tampilan laporan |
| Browser | Chrome Android terbaru dan dua versi sebelumnya; tampilan desktop tetap rapi |
| Aksesibilitas | Kontras WCAG AA, target sentuh ≥ 48 px, status tidak hanya bergantung pada warna |

Catatan hosting: jika aplikasi wajib berjalan di server internal PLN dan tidak boleh memakai layanan cloud, stack diganti sejak awal (misalnya Laravel + MySQL di server sendiri). **Konfirmasi ini sebelum tahap 1.**

---

## 8. Sistem desain

Tampilan harus terasa seperti **alat kerja industri**: tegas, padat informasi, mudah dibaca di lapangan. Bukan template landing page, bukan "AI slop". Referensi rasa: aplikasi kasir/POS yang serius, aplikasi logistik gudang, panel instrumen industri.

### 8.1 Warna (definisikan sebagai token di Tailwind config / CSS variables)

| Token | Hex | Dipakai untuk |
| --- | --- | --- |
| `ground` | `#EEF0EE` | Latar halaman |
| `panel` | `#FFFFFF` | Kartu, header, bottom nav, area tombol bawah |
| `line` | `#CDD2D6` | Border panel, header, nav |
| `line-soft` | `#DDE1E3` | Pemisah baris di dalam list |
| `input-border` | `#8A949B` | Border input dan tombol sekunder |
| `ink` | `#14191D` | Teks utama, tombol pilihan aktif (chip/segmen) |
| `muted` | `#4A535A` | Teks sekunder, label kecil |
| `placeholder` | `#6B747B` | Placeholder input |
| `brand` | `#0A4D78` | Aksen utama, aksi "Masuk", tab nav aktif, link (hover `#063654`) |
| `keluar` | `#B4410E` | Semua yang berkaitan dengan barang keluar |
| `stripe` | `#F2B705` | HANYA garis 4 px di atas header dan layar login |
| `aman-text` / `aman-dot` | `#1F5E36` / `#2E8049` | Status Aman; juga tombol export Excel (`#1F5E36`) |
| `menipis-text` / `menipis-bg` / `menipis-border` / `menipis-icon` | `#6E4700` / `#FBEBC4` / `#E2BD62` / `#B27800` | Status Menipis dan peringatan restok |
| `habis` | `#A3271F` | Badge Habis (teks putih) |
| `error-text` / `error-bg` / `error-border` | `#8E1F17` / `#F8E1DE` / `#D9A39C` | Pesan error |

Catatan: `brand` adalah perkiraan awal. Sesuaikan dengan warna resmi dari logo PLN Indonesia Power begitu file logo tersedia, lalu ubah di satu tempat (token).

### 8.2 Tipografi
- **IBM Plex Sans** (400, 500, 600, 700) untuk semua teks. **IBM Plex Mono** (500, 600) hanya untuk kode barang.
- Semua angka memakai `font-variant-numeric: tabular-nums`.
- Skala:
  - Judul layar (h1): 22 px / 700, letter-spacing −0.01em
  - Judul aplikasi di header: 17 px / 700
  - Isi / input: 16 px (minimal, supaya iOS/Android tidak zoom)
  - Label field: 14 px / 600
  - Teks sekunder: 12.5–13.5 px, warna `muted`
  - Judul seksi kecil: 13 px / 600, HURUF BESAR, letter-spacing 0.06em, warna `muted`
  - Angka stok di detail: 44 px / 700; angka input jumlah: 30 px / 700; angka ringkasan laporan: 30 px / 700
- Satuan selalu tampil di samping angka, ukuran lebih kecil dan warna `muted` ("14 pcs", "3,5 m").

### 8.3 Bentuk dan ukuran
- Radius: **6 px** untuk kartu, input, tombol. **4 px** untuk badge dan logo placeholder. Tidak ada sudut sangat bulat.
- Border 1 px `line`; input dan tombol sekunder 1 px `input-border`; elemen yang dipilih/ditekankan 1.5 px `ink`.
- Tanpa bayangan (shadow), tanpa gradient, tanpa blur.
- Target sentuh minimal 44 px, umumnya 48–56 px.
- Padding halaman 16 px; jarak antar seksi 14–18 px.

### 8.4 Ikon
- Ikon garis (stroke 2 px, ujung bulat), satu set konsisten, misalnya **Lucide**. Tidak ada emoji.
- Ikon menu: Transaksi = dua panah naik-turun; Daftar Barang = kotak/paket; Laporan = dokumen bergaris.
- Masuk = panah ke bawah; Keluar = panah ke atas.

### 8.5 Dilarang
- Gradient ungu/biru, glassmorphism, blur, glow, bayangan tebal.
- Emoji sebagai ikon.
- Kartu bersudut sangat bulat dengan banyak ruang kosong tanpa fungsi.
- Kalimat basa-basi ("Selamat datang kembali!", "Kelola inventaris dengan mudah").
- Dashboard penuh grafik; animasi berlebihan.
- Font Inter/Roboto/Arial default.
- Status yang hanya dibedakan dengan warna tanpa teks.

---

## 9. Komponen dan layar

Mockup dirancang untuk HP **390 × 844 px**. Semua layar memakai kolom tunggal. Di desktop, batasi lebar konten (misalnya maks. 480 px di tengah) supaya tidak melar.

### 9.1 Komponen bersama

**Header aplikasi** (semua layar utama)
- Latar `panel`, garis atas 4 px `stripe`, garis bawah 1 px `line`, padding 10/16 px.
- Kiri: logo 44×44 px. Tengah: "Gudang HAR" (17/700) dan di bawahnya "PLN Indonesia Power · [nama unit]" (12.5 px, `muted`).
- Kanan: tombol akun 44×44 (ikon user, border `line`).

**Header layar turunan** (contoh: Detail Barang)
- Tombol kembali 48×48 di kiri, judul layar, tombol sekunder "Edit" di kanan.

**Bottom navigation**
- Tinggi 68 px, 3 kolom sama lebar, latar `panel`, border atas `line`.
- Tiap tab: ikon 24 px di atas label 12.5 px.
- Tab aktif: warna `brand`, label 700, garis atas 3 px `brand`, `aria-current="page"`. Tab tidak aktif: `muted`, 500.

**Area tombol aksi bawah** (di atas bottom nav)
- Latar `panel`, border atas `line`, padding 12/16 px.
- Tombol utama lebar penuh, tinggi 56 px, 17 px / 700, teks putih.

**Toggle Masuk/Keluar (segmented)**
- Dua tombol sama lebar, tinggi 56 px, dibungkus border 1.5 px `ink`, radius 6.
- Aktif Masuk: latar `brand`, teks putih. Aktif Keluar: latar `keluar`, teks putih. Tidak aktif: putih, teks `ink`.
- Ikon panah di kiri label.

**Stepper jumlah**
- Tinggi 64 px: tombol − (64 px), field angka (flex), tombol + (64 px).
- Field: border 1.5 px `ink`, angka rata kanan 30/700, satuan di kanan (16 px, `muted`). `inputmode="decimal"`.

**Input teks**
- Tinggi 52 px, border 1 px `input-border`, radius 6, padding 14 px, teks 16 px.
- Label di atas (14/600). Penanda opsional: "(opsional)" dengan bobot 400 warna `muted`.

**Chip filter**
- Tinggi 40 px, padding 14 px, radius 6.
- Aktif: latar `ink`, teks putih 600. Tidak aktif: putih, border `input-border`, teks 500.

**Baris list barang**
- Tinggi minimal 64 px, padding 12/14 px, pemisah `line-soft`, seluruh baris bisa diketuk.
- Kiri: nama (16/600, terpotong elipsis) dan di bawahnya kode (mono) · Rak X (13 px, `muted`).
- Kanan: stok (18/700) + satuan (13 px, `muted`) dan badge status di bawahnya.

**Badge status**
- Aman: titik hijau `aman-dot` + teks "Aman" `aman-text` 12/600, tanpa latar.
- Menipis: latar `menipis-bg`, border `menipis-border`, ikon segitiga `menipis-icon`, teks "Menipis" `menipis-text` 12/700.
- Habis: latar `habis`, teks putih "Habis" 12/700.

**Penanda jenis transaksi di list**
- Keluar: jumlah dengan tanda "−" warna `keluar` 700, label "KELUAR" 11.5/700.
- Masuk: jumlah dengan tanda "+" warna `brand` 700, label "MASUK".

**Pesan error inline**
- Latar `error-bg`, border `error-border`, teks `error-text` 13.5/500, radius 6, `role="alert"`.

### 9.2 Layar Login
- Garis atas `stripe` 4 px, latar `ground`, konten di tengah vertikal, padding samping 24 px.
- Logo besar (sekitar 200×64), judul "Gudang HAR" (28/700), subjudul "Pencatatan barang gudang pemeliharaan · [nama unit]".
- Kartu putih berisi: field NIP/username, field password dengan tombol "Lihat"/"Sembunyikan", tombol "Masuk" (56 px, `brand`).
- Di bawah kartu: teks bantuan tentang akun dari admin.

### 9.3 Layar Transaksi (layar utama)
Urutan dari atas:
1. Header aplikasi.
2. Judul "Catat transaksi".
3. Toggle Masuk/Keluar.
4. Field **Barang**: kartu putih berisi kode (mono, `muted`), nama (17/600), "Rak B-03 · Stok **14 pcs**", dan tombol sekunder "Ganti". Jika belum dipilih: field pencarian besar.
5. Field **Jumlah** dengan stepper, lalu info sisa/stok setelah transaksi, atau pesan error jika melebihi stok.
6. Field **Tanggal**.
7. Field **Keterangan (opsional)** dengan placeholder "No. WO / peralatan tujuan".
8. Seksi "TERAKHIR DICATAT": baris berisi label jenis (KELUAR/MASUK berwarna), nama barang, jumlah + satuan.
9. Area tombol bawah: "Simpan barang keluar" (latar `keluar`) atau "Simpan barang masuk" (latar `brand`), mengikuti toggle.
10. Bottom navigation (Transaksi aktif).

### 9.4 Layar Daftar Barang (kosong)
- Header aplikasi, judul "Daftar Barang" dengan "0 barang" di kanan.
- Ikon garis rak kosong (72 px), judul "Belum ada barang", teks: "Masukkan barang yang ada di gudang satu per satu. Setelah barang terdaftar, stoknya bisa dicatat lewat menu Transaksi."
- Kartu "SIAPKAN DATA INI": 1 Kode barang (dari label atau katalog), 2 Nama barang dan satuannya, 3 Jumlah stok yang ada sekarang. Nomor memakai font mono warna `brand`.
- Tombol bawah: "+ Tambah barang pertama" (`brand`).

### 9.5 Layar Daftar Barang (terisi)
- Judul "Daftar Barang" dengan "X dari Y barang" di kanan.
- Field cari dengan ikon kaca pembesar, placeholder "Cari nama atau kode barang".
- Chip filter: Semua · Perlu restok (n) · Habis (n).
- List barang dalam satu kartu putih (komponen baris list).
- Tombol bawah: "+ Tambah barang" (gaya sekunder: putih, border 1.5 px `brand`, teks `brand`).

### 9.6 Layar Detail Barang
- Header layar turunan (kembali · "Detail barang" · Edit).
- Kartu utama: kode (mono), nama (22/700); lalu "STOK SEKARANG" dengan angka besar 44/700 + satuan, badge status di kanan; lalu baris 3 kolom berpemisah: Satuan · Rak · Stok min.
- Dua tombol berdampingan (52 px): "Catat keluar" (`keluar`) dan "Catat masuk" (`brand`).
- Seksi "RIWAYAT TRANSAKSI": tiap baris berisi tanggal · petugas (13 px, `muted`), keterangan (15 px), dan di kanan jumlah bertanda + label jenis.
- Bottom navigation (Daftar Barang aktif).

### 9.7 Layar Laporan
- Header aplikasi, judul "Laporan".
- "Periode": chip Hari ini · Minggu ini · Bulan ini · Pilih tanggal (bisa digulir horizontal), lalu teks rentang tanggal ("1–13 Oktober 2026").
- Dua kartu ringkasan berdampingan: "Barang masuk" (garis atas 4 px `brand`) dan "Barang keluar" (garis atas 4 px `keluar`), masing-masing angka 30/700 + "transaksi".
- Bar peringatan restok (gaya Menipis) dengan panah ke kanan: "3 barang perlu restok, 1 habis", menuju Daftar Barang.
- Seksi "TRANSAKSI" dengan segmen kecil Semua/Masuk/Keluar (tinggi 36 px) di kanan, lalu list: nama barang (15/600), tanggal · petugas, jumlah bertanda di kanan.
- Area tombol bawah dua kolom: "Excel" (latar `aman-text`, teks putih) dan "PDF" (putih, border 1.5 px `ink`), masing-masing dengan ikon unduh.
- Bottom navigation (Laporan aktif).

### 9.8 Status dan umpan balik
- Simpan berhasil: notifikasi singkat di atas area tombol bawah ("Tersimpan: Bearing 6205 ZZ keluar 2 pcs"), hilang otomatis setelah ±3 detik.
- Sedang memuat: tombol menampilkan "Menyimpan…" dan dinonaktifkan; list menampilkan placeholder baris abu-abu, tanpa spinner besar di tengah layar.
- Gagal karena sinyal: pesan "Gagal menyimpan. Periksa sinyal lalu coba lagi." dengan tombol "Coba lagi"; isi form tetap ada.

---

## 10. Aksesibilitas

- Gunakan elemen asli: `<button>`, `<a href>`, `<input>` dengan `<label>`.
- Tombol ikon saja wajib punya `aria-label` (Akun, Kurangi, Tambah, Kembali).
- Toggle dan chip memakai `aria-pressed`; tab nav aktif memakai `aria-current="page"`.
- Pesan error memakai `role="alert"`.
- Kontras teks minimal 4.5:1. Semua kombinasi warna di bagian 8.1 sudah dipilih untuk memenuhi ini; jangan diubah ke warna yang lebih terang.

---

## 11. Tahapan pengerjaan

1. **Fondasi:** setup project, token desain (bagian 8) di Tailwind config, font, skema database dan aturan akses, login, layout dasar (header + bottom navigation + area tombol bawah).
2. **Daftar Barang:** layar kosong, daftar, cari, filter, tambah, edit, detail + riwayat.
3. **Transaksi:** form masuk/keluar, stepper, validasi stok di database, transaksi terakhir, umpan balik simpan. Setelah tahap ini, uji coba dengan 1–2 teknisi HAR.
4. **Laporan:** filter periode dan jenis, ringkasan, peringatan restok, export Excel dan PDF.
5. **PWA dan pemolesan:** manifest, ikon, install ke home screen, kondisi sinyal lemah, lalu review seluruh tampilan di lebar 375 px dan bandingkan dengan bagian 9.

Di akhir setiap tahap: jalankan aplikasi, sebutkan apa yang sudah bisa dicoba, dan tunggu konfirmasi sebelum lanjut.

---

## 12. Risiko

| Risiko | Dampak | Penanganan |
| --- | --- | --- |
| Teknisi malas input karena alurnya terasa lama | Stok tidak akurat | Uji waktu input < 30 detik; pangkas field yang tidak dipakai setelah uji coba |
| Nama barang diinput berbeda-beda oleh banyak orang | Barang dobel, stok terpecah | Kode unik, pencarian sebelum tambah barang, peringatan nama mirip |
| Sinyal hilang saat menyimpan | Transaksi gagal tanpa disadari | Pesan gagal jelas, isi form dipertahankan; mode offline dipertimbangkan di versi berikutnya |
| Kebijakan TI melarang layanan cloud | Harus ganti stack di tengah jalan | Konfirmasi ke bagian TI sebelum tahap 1 |
| Tampilan jadi generik | Kesan tidak profesional | Ikuti bagian 8 dan 9; review per tahap di HP sungguhan |

---

## 13. Pertanyaan terbuka

Tanyakan ke pemilik proyek bila belum terjawab sebelum tahap terkait:

- [ ] Apakah hosting boleh memakai layanan cloud (Supabase/Vercel), atau wajib server internal? (sebelum tahap 1)
- [ ] Apakah semua pengguna boleh menambah dan mengedit barang, atau hanya pengelola gudang? (sebelum tahap 2)
- [ ] Apakah no. WO wajib diisi untuk barang keluar? (sebelum tahap 3)
- [ ] Apakah ada lebih dari satu gudang/lokasi yang perlu dipisahkan stoknya? (sebelum tahap 1)
- [ ] Format laporan apa yang biasa diminta atasan (kolom, kop, tanda tangan)? (sebelum tahap 4)
