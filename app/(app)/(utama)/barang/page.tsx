import { Plus } from "lucide-react";
import Link from "next/link";
import { AreaTombolBawah } from "@/components/area-tombol-bawah";
import { JudulLayar } from "@/components/judul-layar";
import { num } from "@/lib/format";
import { createClient } from "@/lib/supabase/server";
import type { Barang } from "@/lib/types";
import { cls } from "@/lib/ui";
import { DaftarBarang } from "./daftar-barang";

export default async function BarangPage({ searchParams }: { searchParams: Promise<{ filter?: string }> }) {
  const { filter } = await searchParams;
  const supabase = await createClient();
  const { data, error } = await supabase.from("stok_barang").select("id, nama, satuan, aktif, stok, status").order("nama");
  if (error) throw error;
  const barang = (data ?? []).map((b) => ({ ...b, stok: num(b.stok) })) as Barang[];

  if (barang.length === 0) return <Kosong />;

  return (
    <>
      <DaftarBarang barang={barang} filterAwal={filter === "habis" ? filter : "semua"} />
      <AreaTombolBawah>
        <Link href="/barang/baru" className="flex h-14 w-full items-center justify-center gap-2 rounded-panel border-[1.5px] border-brand bg-panel text-[17px] font-bold text-brand">
          <Plus size={22} strokeWidth={2.25} aria-hidden />
          Tambah barang
        </Link>
      </AreaTombolBawah>
    </>
  );
}

function Kosong() {
  return (
    <>
      <JudulLayar kanan="0 barang">Daftar Barang</JudulLayar>
      <div className="flex flex-col items-center gap-2 px-2 pt-4 text-center">
        <svg width="72" height="72" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" className="text-muted" aria-hidden>
          <path d="M3 3v18M21 3v18M3 9h18M3 15h18M3 21h18" />
        </svg>
        <h2 className="text-[18px] font-bold">Belum ada barang</h2>
        <p className="text-[14px] text-muted">
          Masukkan barang yang ada di gudang satu per satu. Setelah barang terdaftar, stoknya bisa dicatat lewat menu Transaksi.
        </p>
      </div>
      <section className={`${cls.kartu} p-4`}>
        <h3 className={cls.seksi}>Siapkan data ini</h3>
        <ol className="mt-3 flex flex-col gap-2.5 text-[15px]">
          {["Nama barang dan satuannya","Jumlah stok yang ada sekarang"].map((t, i) => (
            <li key={t} className="flex gap-3">
              <span className="font-mono font-semibold text-brand">{i + 1}</span>
              {t}
            </li>
          ))}
        </ol>
      </section>
      <AreaTombolBawah>
        <Link href="/barang/baru" className={`${cls.tombolUtama} bg-brand hover:bg-brand-hover`}>
          <Plus size={22} strokeWidth={2.25} aria-hidden />
          Tambah barang pertama
        </Link>
      </AreaTombolBawah>
    </>
  );
}
