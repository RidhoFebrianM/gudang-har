const fmtAngka = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 3 });
const fmtTanggal = new Intl.DateTimeFormat("id-ID", { day: "2-digit", month: "2-digit", year: "numeric", timeZone: "UTC" });

// 3.5 -> "3,5"
export const angka = (n: number) => fmtAngka.format(n);

// "2026-10-13" -> "13/10/2026"
export const tanggal = (iso: string) => fmtTanggal.format(new Date(`${iso}T00:00:00Z`));

// Input jumlah: terima koma atau titik desimal. Kosong/tidak valid -> NaN.
export const parseAngka = (s: string) => (s.trim() === "" ? NaN : Number(s.trim().replace(",", ".")));

// Tanggal hari ini di perangkat, format yyyy-mm-dd untuk <input type="date">.
export const hariIni = () => new Date().toLocaleDateString("en-CA");

// Postgres numeric datang sebagai string atau number.
export const num = (v: unknown) => Number(v ?? 0);
