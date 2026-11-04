import { notFound } from "next/navigation";
import { HeaderTurunan } from "@/components/header-turunan";
import { Konten } from "@/components/konten";
import { num } from "@/lib/format";
import { createClient } from "@/lib/supabase/server";
import { FormUbahTransaksi, type TransaksiUbah } from "./form-ubah-transaksi";

export default async function UbahTransaksiPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ kembali?: string }>;
}) {
  const [{ id }, { kembali }] = await Promise.all([params, searchParams]);
  // Hanya path di dalam aplikasi ("/..."), bukan "//situs-lain".
  const balik = kembali?.startsWith("/") && !kembali.startsWith("//") ? kembali : "/transaksi";

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("transaksi")
    .select("id, jenis, jumlah, tanggal, keterangan, pengguna(nama), barang(id, nama, satuan)")
    .eq("id", id)
    .maybeSingle();
  // id bukan uuid -> error 22P02 dari Postgres; perlakukan sebagai tidak ditemukan.
  if (error && error.code !== "22P02") throw error;
  if (!data) notFound();

  const t = data as unknown as TransaksiUbah;
  const s = await supabase.from("stok_barang").select("stok").eq("id", t.barang.id).single();
  if (s.error) throw s.error;
  const transaksi: TransaksiUbah = { ...t, jumlah: num(t.jumlah), barang: { ...t.barang, stok: num(s.data.stok) } };

  return (
    <>
      <HeaderTurunan kembali={balik} judul="Ubah transaksi" />
      <Konten>
        <FormUbahTransaksi t={transaksi} kembali={balik} />
      </Konten>
    </>
  );
}
