# CLAUDE.md — Gudang HAR · PLN Indonesia Power

Acuan lengkap: `PRD.md`. File ini ringkasan aturan yang wajib diikuti di setiap sesi.
Status, riwayat, cara deploy & pemulihan: `SESSION.md` (baca dulu saat melanjutkan).

## Cara kerja
- Kerjakan bertahap sesuai PRD bagian 11. Di akhir setiap tahap: jalankan app, sebutkan apa yang bisa dicoba, tunggu konfirmasi.
- Ikuti spesifikasi tampilan PRD bagian 8 & 9 **persis**. Jangan ganti warna/font/pola komponen. Ragu → tanya.
- Database mulai **kosong**. Jangan buat seed/data contoh barang.
- Logo: pakai file resmi `public/logo-pln-ip.png` (atau `.svg`). Jangan gambar ulang logo.
- Bahasa UI: Bahasa Indonesia, istilah sehari-hari (bukan istilah IT). Format Indonesia: `13/10/2026`, `3,5`.
- Stack: Next.js (App Router) + TypeScript + Tailwind CSS + Supabase (Postgres + Auth). PWA, mobile-first.

## Aturan data (PRD bagian 6)
- Tabel: `pengguna`, `barang`, `transaksi`.
- **Stok = total masuk − total keluar** per barang, dihitung lewat view/fungsi database. Tidak ada kolom stok yang bisa diedit.
- Validasi stok untuk transaksi keluar dilakukan **di database, atomik** (fungsi RPC dengan lock), supaya input bersamaan tidak membuat stok minus.
- **Perubahan dari PRD (permintaan pemilik):** transaksi **boleh diubah/dihapus** lewat `ubah_transaksi()` / `hapus_transaksi()` (jenis, jumlah, tanggal, keterangan; barang tidak bisa diganti). Keduanya mengunci baris barang dan menolak kalau stok jadi minus.
- Barang boleh dihapus **hanya jika belum punya transaksi** (FK restrict). Kalau masih ada, hapus transaksinya dulu atau nonaktifkan (`aktif = false`). Barang nonaktif disembunyikan dari pencarian transaksi.
- **Perubahan dari PRD (13/10/2026, permintaan pemilik):** kode barang, lokasi rak, dan stok minimum **dihapus** dari data dan tampilan. Abaikan bagian PRD yang menyebutnya (termasuk status Menipis, filter Perlu restok, kolom Kode di laporan).
- `jumlah > 0`, boleh desimal. `nama` barang unik (tanpa beda huruf besar/kecil). `satuan` wajib.
- Stok awal saat tambah barang dicatat sebagai transaksi `masuk` berketerangan "Stok awal".
- `petugas_id` dan `dibuat_pada` diisi otomatis dari sesi/server, bukan dari klien.
- Status stok: `habis` jika stok = 0; selain itu `aman`.
- RLS aktif di semua tabel. Login wajib. Akun dibuat admin (tanpa pendaftaran bebas). Pengguna `aktif = false` tidak bisa login.

## Sistem desain (PRD bagian 8)
Rasa: **alat kerja industri** — tegas, padat informasi, terbaca di bawah matahari. Bukan template landing page.

### Token warna (satu sumber: CSS variables / Tailwind config)
| Token | Hex | Pakai untuk |
| --- | --- | --- |
| `ground` | `#EEF0EE` | Latar halaman |
| `panel` | `#FFFFFF` | Kartu, header, bottom nav, area tombol bawah |
| `line` | `#CDD2D6` | Border panel, header, nav |
| `line-soft` | `#DDE1E3` | Pemisah baris list |
| `input-border` | `#8A949B` | Border input & tombol sekunder |
| `ink` | `#14191D` | Teks utama, chip/segmen aktif |
| `muted` | `#4A535A` | Teks sekunder, label kecil |
| `placeholder` | `#6B747B` | Placeholder |
| `brand` | `#0A4D78` (hover `#063654`) | Aksen utama, aksi Masuk, tab aktif, link |
| `keluar` | `#B4410E` | Semua yang terkait barang keluar |
| `stripe` | `#F2B705` | HANYA garis 4 px di atas header & layar login |
| `aman-text` / `aman-dot` | `#1F5E36` / `#2E8049` | Status Aman; tombol Excel (`#1F5E36`) |
| `menipis-text/-bg/-border/-icon` | `#6E4700` / `#FBEBC4` / `#E2BD62` / `#B27800` | Menipis & peringatan restok |
| `habis` | `#A3271F` | Badge Habis (teks putih) |
| `error-text/-bg/-border` | `#8E1F17` / `#F8E1DE` / `#D9A39C` | Pesan error |

Jangan ganti ke warna yang lebih terang (kontras WCAG AA sudah dihitung).

### Tipografi
- **IBM Plex Sans** 400/500/600/700 untuk semua teks; **IBM Plex Mono** 500/600 hanya untuk kode barang.
- Semua angka `tabular-nums`.
- h1 22/700 (−0.01em) · judul header 17/700 · isi & input min 16 px · label 14/600 · sekunder 12.5–13.5 `muted` · judul seksi 13/600 UPPERCASE 0.06em `muted`.
- Angka stok detail 44/700; angka input jumlah 30/700; angka ringkasan laporan 30/700.
- Satuan selalu di samping angka, lebih kecil, `muted` ("14 pcs", "3,5 m").

### Bentuk
- Radius **6 px** (kartu, input, tombol), **4 px** (badge, logo placeholder). Tanpa sudut sangat bulat.
- Border 1 px `line`; input/tombol sekunder 1 px `input-border`; elemen terpilih 1.5 px `ink`.
- **Tanpa shadow, gradient, blur.**
- Target sentuh min 44 px, umumnya 48–56 px. Padding halaman 16 px; jarak seksi 14–18 px.
- Kolom tunggal; di desktop konten maks. 480 px di tengah.

### Ikon
- Lucide (stroke 2, ujung bulat). Tanpa emoji.
- Transaksi = panah naik-turun; Daftar Barang = paket; Laporan = dokumen bergaris. Masuk = panah bawah; Keluar = panah atas.

### Dilarang
Gradient ungu/biru, glassmorphism, blur, glow, bayangan tebal · emoji ikon · kartu sangat bulat & lapang tanpa fungsi · kalimat basa-basi ("Selamat datang kembali!") · dashboard penuh grafik, animasi berlebihan · font Inter/Roboto/Arial · status hanya dibedakan warna tanpa teks.

## Komponen kunci (PRD 9.1 — detail lengkap di PRD)
- Header: `panel`, stripe 4 px atas, line 1 px bawah, padding 10/16; logo 44×44 · "Gudang HAR" + "PLN Indonesia Power · [unit]" · tombol akun 44×44.
- Bottom nav: tinggi 68, 3 kolom, ikon 24 + label 12.5; aktif `brand` 700 + garis atas 3 px + `aria-current="page"`.
- Area tombol bawah: tombol utama lebar penuh 56 px, 17/700.
- Toggle Masuk/Keluar: 56 px, border 1.5 `ink`; aktif Masuk `brand`, aktif Keluar `keluar`. Default Keluar.
- Stepper: 64 px; field border 1.5 `ink`, angka kanan 30/700, `inputmode="decimal"`.
- Input: 52 px, border `input-border`, label 14/600, "(opsional)" 400 `muted`.
- Chip: 40 px; aktif `ink` teks putih 600.
- Badge: Aman (titik + teks), Menipis (bg/border/ikon segitiga), Habis (bg `habis` teks putih).
- Error inline: `error-*`, 13.5/500, `role="alert"`.
- Simpan sukses: toast di atas area tombol bawah, hilang ±3 detik. Memuat: tombol "Menyimpan…" disabled, list skeleton. Gagal sinyal: "Gagal menyimpan. Periksa sinyal lalu coba lagi." + "Coba lagi", isi form tetap.

## Aksesibilitas
Elemen asli (`button`, `a`, `input`+`label`); tombol ikon wajib `aria-label`; toggle/chip `aria-pressed`; error `role="alert"`; kontras ≥ 4.5:1.
