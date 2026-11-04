import { ArrowDown, ArrowUp } from "lucide-react";
import Link from "next/link";
import { BadgeStatus } from "@/components/badge-status";
import { HeaderTurunan } from "@/components/header-turunan";
import { JumlahBertanda } from "@/components/jumlah";
import { Konten } from "@/components/konten";
import { angka, num, tanggal } from "@/lib/format";
import { createClient } from "@/lib/supabase/server";
import type { Transaksi } from "@/lib/types";
import { cls } from "@/lib/ui";
import { ambilBarang } from "../ambil-barang";

export default async function DetailBarangPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const barang = await ambilBarang(id);
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("transaksi")
    .select("id, jenis, jumlah, tanggal, keterangan, dibuat_pada, pengguna(nama)")
    .eq("barang_id", id)
    .order("tanggal", { ascending: false })
    .order("dibuat_pada", { ascending: false });
  if (error) throw error;
  const riwayat = (data ?? []) as unknown as Transaksi[];

  return (
    <>
      <HeaderTurunan
        kembali="/barang"
        judul="Detail barang"
        kanan={
          <Link href={`/barang/${id}/edit`} className={`${cls.tombolSekunder} mr-2`}>
            Edit
          </Link>
        }
      />
      <Konten>
        <section className={cls.kartu}>
          <div className="p-4">
            <h2 className="text-[22px] leading-tight font-bold">{barang.nama}</h2>
            {!barang.aktif && (
              <p className="mt-1 text-[13px] font-semibold text-muted">Nonaktif · tidak muncul di pencarian Transaksi</p>
            )}
            <p className={`${cls.seksi} mt-4`}>Stok sekarang</p>
            <div className="flex items-end justify-between gap-3">
              <p className="text-[44px] leading-none font-bold">
                {angka(barang.stok)} <span className="text-[18px] font-normal text-muted">{barang.satuan}</span>
              </p>
              <BadgeStatus status={barang.status} />
            </div>
          </div>
        </section>

        {barang.aktif && (
          <div className="grid grid-cols-2 gap-3">
            <Link
              href={`/transaksi?barang=${id}&jenis=keluar`}
              className="flex h-[52px] items-center justify-center gap-2 rounded-panel bg-keluar text-[16px] font-bold text-white"
            >
              <ArrowUp size={20} strokeWidth={2.25} aria-hidden />
              Catat keluar
            </Link>
            <Link
              href={`/transaksi?barang=${id}&jenis=masuk`}
              className="flex h-[52px] items-center justify-center gap-2 rounded-panel bg-brand text-[16px] font-bold text-white hover:bg-brand-hover"
            >
              <ArrowDown size={20} strokeWidth={2.25} aria-hidden />
              Catat masuk
            </Link>
          </div>
        )}

        <section className="flex flex-col gap-2">
          <h3 className={cls.seksi}>Riwayat transaksi</h3>
          {riwayat.length === 0 ? (
            <p className={`${cls.kartu} px-3.5 py-4 text-[14px] text-muted`}>Belum ada transaksi untuk barang ini.</p>
          ) : (
            <ul className={cls.kartu}>
              {riwayat.map((t) => (
                <li key={t.id} className="border-b border-line-soft last:border-b-0">
                  <Link href={`/transaksi/${t.id}?kembali=${encodeURIComponent(`/barang/${id}`)}`} className="flex items-center gap-3 px-3.5 py-3">
                  <div className="min-w-0 flex-1">
                    <p className="text-[13px] text-muted">
                      {tanggal(t.tanggal)} · {t.pengguna?.nama ?? "–"}
                    </p>
                    <p className="text-[15px]">{t.keterangan ?? <span className="text-muted">Tanpa keterangan</span>}</p>
                  </div>
                  <JumlahBertanda jenis={t.jenis} jumlah={num(t.jumlah)} satuan={barang.satuan} />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </Konten>
    </>
  );
}
