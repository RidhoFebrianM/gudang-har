// Rentang tanggal laporan (PRD 4.3). Semua tanggal yyyy-mm-dd; hitungan pakai UTC supaya bebas zona waktu.
export const PERIODE = ["hari", "minggu", "bulan", "pilih"] as const;
export type Periode = (typeof PERIODE)[number];

const BULAN = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];

const valid = (s?: string): s is string => !!s && /^\d{4}-\d{2}-\d{2}$/.test(s) && !isNaN(Date.parse(s));
const geser = (iso: string, hari: number) => new Date(Date.parse(`${iso}T00:00:00Z`) + hari * 864e5).toISOString().slice(0, 10);

// Hari ini di Indonesia (WIB), dipakai server supaya "Hari ini" tidak bergeser karena zona server.
export const hariIniWIB = () => new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Jakarta" });

export function rentang(periode: Periode, hariIni: string, dari?: string, sampai?: string) {
  if (periode === "hari") return { dari: hariIni, sampai: hariIni };
  if (periode === "minggu") {
    const hariKe = new Date(`${hariIni}T00:00:00Z`).getUTCDay(); // 0 = Minggu
    return { dari: geser(hariIni, -((hariKe + 6) % 7)), sampai: hariIni }; // mulai Senin
  }
  if (periode === "pilih" && valid(dari) && valid(sampai)) {
    return dari <= sampai ? { dari, sampai } : { dari: sampai, sampai: dari };
  }
  return { dari: `${hariIni.slice(0, 8)}01`, sampai: hariIni };
}

// "2026-10-01".."2026-10-13" -> "1–13 Oktober 2026"
export function teksRentang(dari: string, sampai: string) {
  const [y1, m1, d1] = dari.split("-").map(Number);
  const [y2, m2, d2] = sampai.split("-").map(Number);
  const akhir = `${d2} ${BULAN[m2 - 1]} ${y2}`;
  if (dari === sampai) return akhir;
  if (y1 === y2 && m1 === m2) return `${d1}–${akhir}`;
  if (y1 === y2) return `${d1} ${BULAN[m1 - 1]} – ${akhir}`;
  return `${d1} ${BULAN[m1 - 1]} ${y1} – ${akhir}`;
}
