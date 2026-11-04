import { num } from "@/lib/format";
import { createClient } from "@/lib/supabase/server";
import type { Barang, Transaksi } from "@/lib/types";
import { FormTransaksi } from "./form-transaksi";

export default async function TransaksiPage({ searchParams }: { searchParams: Promise<{ barang?: string; jenis?: string }> }) {
  const { barang: barangAwal, jenis } = await searchParams;
  const supabase = await createClient();
  const [b, t] = await Promise.all([
    supabase
      .from("stok_barang")
      .select("id, nama, satuan, aktif, stok, status")
      .eq("aktif", true)
      .order("nama"),
    supabase
      .from("transaksi")
      .select("id, jenis, jumlah, tanggal, keterangan, dibuat_pada, pengguna(nama), barang(nama, satuan)")
      .order("dibuat_pada", { ascending: false })
      .limit(10),
  ]);
  if (b.error) throw b.error;
  if (t.error) throw t.error;

  const barang = (b.data ?? []).map((x) => ({ ...x, stok: num(x.stok) })) as Barang[];
  const terakhir = (t.data ?? []).map((x) => ({ ...x, jumlah: num(x.jumlah) })) as unknown as Transaksi[];

  return (
    <FormTransaksi
      // key: form diatur ulang saat datang dari "Catat keluar/masuk" di detail barang.
      key={`${barangAwal ?? ""}-${jenis ?? ""}`}
      barang={barang}
      terakhir={terakhir}
      barangAwal={barangAwal}
      jenisAwal={jenis === "masuk" ? "masuk" : "keluar"}
    />
  );
}
