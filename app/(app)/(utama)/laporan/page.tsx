import { num } from "@/lib/format";
import { hariIniWIB, PERIODE, rentang, type Periode } from "@/lib/periode";
import { createClient } from "@/lib/supabase/server";
import type { BarisLaporan } from "@/lib/types";
import { Laporan } from "./laporan";

const HALAMAN = 1000; // batas baris per permintaan Supabase

export default async function LaporanPage({
  searchParams,
}: {
  searchParams: Promise<{ periode?: string; dari?: string; sampai?: string }>;
}) {
  const sp = await searchParams;
  const periode: Periode = PERIODE.includes(sp.periode as Periode) ? (sp.periode as Periode) : "bulan";
  const { dari, sampai } = rentang(periode, hariIniWIB(), sp.dari, sp.sampai);
  const supabase = await createClient();

  const ambilHalaman = (mulai: number) =>
    supabase
      .from("transaksi")
      .select("id, jenis, jumlah, tanggal, keterangan, dibuat_pada, pengguna(nama), barang(nama, satuan)")
      .gte("tanggal", dari)
      .lte("tanggal", sampai)
      .order("tanggal", { ascending: false })
      .order("dibuat_pada", { ascending: false })
      .order("id")
      .range(mulai, mulai + HALAMAN - 1);

  // Ambil semua halaman: laporan tidak boleh terpotong diam-diam.
  const [baris, habis] = await Promise.all([
    (async () => {
      const semua: BarisLaporan[] = [];
      for (let mulai = 0; ; mulai += HALAMAN) {
        const { data, error } = await ambilHalaman(mulai);
        if (error) throw error;
        semua.push(...(data as unknown as BarisLaporan[]).map((t) => ({ ...t, jumlah: num(t.jumlah) })));
        if (data.length < HALAMAN) return semua;
      }
    })(),
    supabase.from("stok_barang").select("id", { count: "exact", head: true }).eq("aktif", true).eq("status", "habis"),
  ]);
  if (habis.error) throw habis.error;

  return (
    <Laporan
      periode={periode}
      dari={dari}
      sampai={sampai}
      transaksi={baris}
      jumlahHabis={habis.count ?? 0}
    />
  );
}
