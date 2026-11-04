"use client";

import { ChevronRight, Download, TriangleAlert } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { AreaTombolBawah } from "@/components/area-tombol-bawah";
import { Field } from "@/components/field";
import { JudulLayar } from "@/components/judul-layar";
import { JumlahBertanda } from "@/components/jumlah";
import { PesanError } from "@/components/pesan-error";
import { buatExcel, buatPdf, type DataLaporan } from "@/lib/export-laporan";
import { tanggal } from "@/lib/format";
import { teksRentang, type Periode } from "@/lib/periode";
import type { BarisLaporan, Jenis } from "@/lib/types";
import { cls } from "@/lib/ui";

type FilterJenis = "semua" | Jenis;

const CHIP_PERIODE: [Periode, string][] = [
  ["hari", "Hari ini"],
  ["minggu", "Minggu ini"],
  ["bulan", "Bulan ini"],
  ["pilih", "Pilih tanggal"],
];
const SEGMEN_JENIS: [FilterJenis, string][] = [
  ["semua", "Semua"],
  ["masuk", "Masuk"],
  ["keluar", "Keluar"],
];

const MIME = {
  excel: ["xlsx", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"],
  pdf: ["pdf", "application/pdf"],
} as const;

async function logoDataUrl() {
  const blob = await (await fetch("/logo-pln-ip.png")).blob();
  return new Promise<string>((ok, gagal) => {
    const r = new FileReader();
    r.onload = () => ok(r.result as string);
    r.onerror = gagal;
    r.readAsDataURL(blob);
  });
}

export function Laporan({
  periode,
  dari,
  sampai,
  transaksi,
  jumlahHabis,
}: {
  periode: Periode;
  dari: string;
  sampai: string;
  transaksi: BarisLaporan[];
  jumlahHabis: number;
}) {
  const router = useRouter();
  const [memuat, startTransition] = useTransition();
  const [jenis, setJenis] = useState<FilterJenis>("semua");
  const [mengekspor, setMengekspor] = useState<keyof typeof MIME | null>(null);
  const [gagal, setGagal] = useState(false);

  const url = (p: Periode, d = dari, s = sampai) => (p === "pilih" ? `/laporan?periode=pilih&dari=${d}&sampai=${s}` : `/laporan?periode=${p}`);
  const halamanIni = url(periode);
  const buka = (p: Periode, d = dari, s = sampai) => startTransition(() => router.replace(url(p, d, s), { scroll: false }));

  const jumlahMasuk = transaksi.filter((t) => t.jenis === "masuk").length;
  const tampil = jenis === "semua" ? transaksi : transaksi.filter((t) => t.jenis === jenis);
  const rentangTeks = teksRentang(dari, sampai);

  async function ekspor(format: keyof typeof MIME) {
    setMengekspor(format);
    setGagal(false);
    try {
      const data: DataLaporan = {
        periode: rentangTeks,
        jenis: SEGMEN_JENIS.find(([j]) => j === jenis)![1],
        jumlahMasuk,
        jumlahKeluar: transaksi.length - jumlahMasuk,
        baris: tampil,
      };
      const isi = await (format === "excel" ? buatExcel : buatPdf)(data, await logoDataUrl());
      const [ext, mime] = MIME[format];
      const a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob([isi], { type: mime }));
      a.download = `Laporan Gudang HAR ${dari} sd ${sampai}.${ext}`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 10_000);
    } catch (e) {
      console.error(e);
      setGagal(true);
    } finally {
      setMengekspor(null);
    }
  }

  return (
    <>
      <JudulLayar>Laporan</JudulLayar>

      <section className="flex flex-col gap-2">
        <h2 className={cls.label}>Periode</h2>
        <div className="-mx-4 flex gap-2 overflow-x-auto px-4">
          {CHIP_PERIODE.map(([p, label]) => (
            <button
              key={p}
              type="button"
              aria-pressed={periode === p}
              onClick={() => buka(p)}
              className={`h-10 shrink-0 rounded-panel px-3.5 text-[14px] ${
                periode === p ? "bg-ink font-semibold text-white" : "border border-input-border bg-panel font-medium"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
        {periode === "pilih" && (
          <div className="grid grid-cols-2 gap-3">
            <Field id="dari" label="Dari">
              <input id="dari" type="date" value={dari} max={sampai} required onChange={(e) => e.target.value && buka("pilih", e.target.value, sampai)} className={cls.input} />
            </Field>
            <Field id="sampai" label="Sampai">
              <input id="sampai" type="date" value={sampai} min={dari} required onChange={(e) => e.target.value && buka("pilih", dari, e.target.value)} className={cls.input} />
            </Field>
          </div>
        )}
        <p className="text-[13.5px] text-muted">{rentangTeks}</p>
      </section>

      <div aria-busy={memuat} className={`flex flex-col gap-4 ${memuat ? "opacity-60" : ""}`}>
        <div className="grid grid-cols-2 gap-3">
          {(
            [
              ["Barang masuk", jumlahMasuk, "border-t-brand"],
              ["Barang keluar", transaksi.length - jumlahMasuk, "border-t-keluar"],
            ] as const
          ).map(([label, n, garis]) => (
            <div key={label} className={`${cls.kartu} border-t-4 ${garis} px-3.5 py-3`}>
              <p className="text-[14px] font-semibold">{label}</p>
              <p className="text-[30px] leading-tight font-bold">
                {n} <span className="text-[14px] font-normal text-muted">transaksi</span>
              </p>
            </div>
          ))}
        </div>

        {jumlahHabis > 0 && (
          <Link
            href="/barang?filter=habis"
            className="flex min-h-12 items-center gap-2.5 rounded-panel border border-menipis-border bg-menipis-bg px-3.5 py-3 text-[14px] font-semibold text-menipis-text"
          >
            <TriangleAlert size={20} strokeWidth={2.25} className="shrink-0 text-menipis-icon" aria-hidden />
            <span className="flex-1">{jumlahHabis} barang habis, perlu restok</span>
            <ChevronRight size={20} strokeWidth={2} aria-hidden />
          </Link>
        )}

        <section className="flex flex-col gap-2">
          <div className="flex items-center justify-between gap-3">
            <h2 className={cls.seksi}>Transaksi</h2>
            <div role="group" aria-label="Jenis transaksi" className="flex overflow-hidden rounded-panel border border-input-border bg-panel">
              {SEGMEN_JENIS.map(([j, label]) => (
                <button
                  key={j}
                  type="button"
                  aria-pressed={jenis === j}
                  onClick={() => setJenis(j)}
                  className={`h-9 px-3 text-[13.5px] ${jenis === j ? "bg-ink font-semibold text-white" : "font-medium"}`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
          {tampil.length === 0 ? (
            <p className={`${cls.kartu} px-3.5 py-4 text-[14px] text-muted`}>Tidak ada transaksi pada periode ini.</p>
          ) : (
            <ul className={cls.kartu}>
              {tampil.map((t) => (
                <li key={t.id} className="border-b border-line-soft last:border-b-0">
                  <Link href={`/transaksi/${t.id}?kembali=${encodeURIComponent(halamanIni)}`} className="flex items-center gap-3 px-3.5 py-3">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[15px] font-semibold">{t.barang?.nama ?? "–"}</p>
                    <p className="truncate text-[13px] text-muted">
                      {tanggal(t.tanggal)} · {t.pengguna?.nama ?? "–"}
                    </p>
                  </div>
                  <JumlahBertanda jenis={t.jenis} jumlah={t.jumlah} satuan={t.barang?.satuan ?? ""} />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <AreaTombolBawah>
        {gagal && (
          <div className="mb-3">
            <PesanError>Gagal membuat file. Periksa sinyal lalu coba lagi.</PesanError>
          </div>
        )}
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => ekspor("excel")}
            disabled={!!mengekspor || memuat || tampil.length === 0}
            className={`${cls.tombolUtama} bg-aman-text`}
          >
            <Download size={20} strokeWidth={2.25} aria-hidden />
            {mengekspor === "excel" ? "Menyiapkan…" : "Excel"}
          </button>
          <button
            type="button"
            onClick={() => ekspor("pdf")}
            disabled={!!mengekspor || memuat || tampil.length === 0}
            className="flex h-14 w-full items-center justify-center gap-2 rounded-panel border-[1.5px] border-ink bg-panel text-[17px] font-bold text-ink disabled:opacity-60"
          >
            <Download size={20} strokeWidth={2.25} aria-hidden />
            {mengekspor === "pdf" ? "Menyiapkan…" : "PDF"}
          </button>
        </div>
      </AreaTombolBawah>
    </>
  );
}
