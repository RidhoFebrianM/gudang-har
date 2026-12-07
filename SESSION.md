# SESSION.md — Catatan kerja Gudang HAR

> Baca file ini dulu saat melanjutkan. Aturan desain & data ada di `CLAUDE.md`, spesifikasi lengkap di `PRD.md`.
> Tidak ada nilai rahasia di sini: kunci ada di `.env.local` / `.env.cloud` (tidak di-commit) dan di Vercel env.

## Status (08/12/2026): LIVE & JALAN

| | |
|---|---|
| Aplikasi live | https://gudang-har-delta.vercel.app |
| Vercel | tim **masdor**, project `gudang-har`, region `sin1` |
| Supabase Cloud | project `gudang-har`, ref `bircnyjdsapwheajadff`, ap-southeast-1, **paket gratis** |
| GitHub | https://github.com/RidhoFebrianM/gudang-har (branch `main`) |
| Data (08/12/2026) | 78 barang, 79 transaksi, 1 akun pengguna (aktif); transaksi terakhir 21/11/2026 |

Fitur yang sudah ada: login (NIP + password), Daftar Barang (cari, tambah, ubah, detail + riwayat, nonaktif/hapus),
Transaksi masuk/keluar (validasi stok atomik di database, bisa diubah/dihapus), Laporan (periode, ringkasan, ekspor Excel & PDF), PWA.

## Riwayat

### 05/11/2026 — pindah akun Vercel
Akun Vercel lama diblokir; project dipindah ke tim `masdor` (alamat jadi `gudang-har-delta.vercel.app`).
Env Vercel: 3 variabel `NEXT_PUBLIC_*` dari `.env.cloud`. `SUPABASE_SECRET_KEY` **sengaja tidak** dipasang di Vercel.

### 08/12/2026 — aplikasi mati, diperbaiki
- **Gejala:** aplikasi tidak bisa login / memuat data. Halaman tetap tampil.
- **Akar masalah:** Supabase gratis **menjeda proyek setelah 7 hari tidak ada aktivitas**. Saat dijeda, domain
  `<ref>.supabase.co` hilang dari DNS (NXDOMAIN). Kode & Vercel tidak bermasalah.
- **Perbaikan:** proyek dipulihkan (restore) lewat Supabase MCP. Butuh ±3 menit untuk auth dan ±1 menit lagi untuk database. Data utuh.
- **Pencegahan:** commit `f72a43a`. Vercel Cron harian memanggil `/api/jaga-aktif`, yang menjalankan rpc `ping()` (`select 1`, tanpa membaca tabel).
  - `vercel.json` → `crons: /api/jaga-aktif`, jadwal `0 1 * * *` (08.00 WIB)
  - `app/api/jaga-aktif/route.ts`, dikecualikan dari redirect login di `proxy.ts`
  - `supabase/migrations/0004_ping.sql` (sudah diterapkan ke produksi)
  - Uji: `curl https://gudang-har-delta.vercel.app/api/jaga-aktif` harus membalas `{"ok":true}`

## Kalau aplikasi mati lagi
1. Buka `/api/jaga-aktif`. Kalau gagal, cek status proyek di https://supabase.com/dashboard (atau MCP `get_project`).
2. Status `INACTIVE` berarti klik **Restore project** dan tunggu `ACTIVE_HEALTHY`. Tidak perlu deploy ulang.
3. Kuota gratis Supabase: maks. **2 proyek aktif** di organisasi ini (sekarang: `spark-demo` + `gudang-har`;
   `botv2` & `DragonBot` dijeda). Menyalakan proyek lain bisa memaksa salah satu dijeda.
4. Cek riwayat cron di Vercel → project gudang-har → Settings → Cron Jobs.

## Menjalankan lokal
- `.env.local` mengarah ke **Supabase lokal** (`127.0.0.1:54321`), `.env.cloud` ke Supabase Cloud.
- Nyalakan Docker Desktop → `npx supabase start` (CLI belum terpasang global; perlu unduh) → `npm run dev`.
- Cek kode: `npx tsc --noEmit` dan `npx eslint .`
- Buat akun (hanya admin, butuh `SUPABASE_SECRET_KEY`):
  `node --env-file=.env.cloud scripts/buat-akun.mjs <nip> <password> "<nama>" ["<unit>"]`
- Next.js 16: baca dokumentasi di `node_modules/next/dist/docs/` sebelum menulis kode (lihat `AGENTS.md`).

## Deploy ke produksi
Vercel project **tidak** terhubung ke GitHub, jadi push saja tidak meng-update aplikasi.
Deploy langsung dari folder git ditolak (`TEAM_ACCESS_REQUIRED`, email author commit bukan anggota tim), jadi deploy dari salinan `git archive`:

```bash
cd /c/Users/ASUS/Gudang-HAR-Maintenen
D=$TEMP/gh-deploy; mkdir -p $D; git archive HEAD | tar -x -C $D
cd $D; vercel link --yes --project gudang-har --scope masdor; vercel deploy --prod --yes --scope masdor
# setelah selesai, hapus $D (berisi .env.local hasil vercel link)
```
`.vercelignore` memblokir `.env*` sehingga kunci tidak ikut ter-upload.
Folder repo ini masih punya `.vercel/` milik akun lama; jangan `vercel deploy` dari sini.

Migrasi database: tulis file baru di `supabase/migrations/000N_*.sql`, terapkan ke produksi (MCP `apply_migration` atau SQL editor dashboard).

## Todo (opsional)
- [ ] Pastikan cron pertama (09/12/2026 08.00 WIB) benar-benar jalan di Vercel → Cron Jobs.
- [ ] Uji login sungguhan dari HP setelah pemulihan.
