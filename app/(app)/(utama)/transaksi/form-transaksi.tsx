"use client";

import { ArrowDown, ArrowUp, Minus, Plus, Search } from "lucide-react";
import Link from "next/link";
import { useEffect, useState, useTransition } from "react";
import { AreaTombolBawah } from "@/components/area-tombol-bawah";
import { Field } from "@/components/field";
import { JudulLayar } from "@/components/judul-layar";
import { PesanError } from "@/components/pesan-error";
import { angka, hariIni, parseAngka } from "@/lib/format";
import type { Barang, Jenis, Transaksi } from "@/lib/types";
import { cls } from "@/lib/ui";
import { simpanTransaksi } from "./actions";

const GAGAL_SINYAL = "Gagal menyimpan. Periksa sinyal lalu coba lagi.";
const bulat = (n: number) => Math.round(n * 1000) / 1000;

function cocok(b: Barang, q: string) {
  const s = q.trim().toLowerCase();
  return b.nama.toLowerCase().includes(s);
}

export function FormTransaksi({
  barang,
  terakhir,
  barangAwal,
  jenisAwal,
}: {
  barang: Barang[];
  terakhir: Transaksi[];
  barangAwal?: string;
  jenisAwal: Jenis;
}) {
  const [jenis, setJenis] = useState<Jenis>(jenisAwal);
  const [barangId, setBarangId] = useState<string | null>(barang.some((b) => b.id === barangAwal) ? barangAwal! : null);
  const [cari, setCari] = useState("");
  const [jumlahStr, setJumlahStr] = useState("1");
  const [tgl, setTgl] = useState(hariIni);
  const [ket, setKet] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3000);
    return () => clearTimeout(t);
  }, [toast]);

  const dipilih = barang.find((b) => b.id === barangId) ?? null;
  const jumlah = parseAngka(jumlahStr);
  const keluar = jenis === "keluar";
  const lebih = keluar && dipilih !== null && jumlah > dipilih.stok;
  const hasil = cari.trim() ? barang.filter((b) => cocok(b, cari)).slice(0, 8) : [];

  function ubahJumlah(delta: number) {
    const n = Number.isFinite(jumlah) ? jumlah : 0;
    setJumlahStr(angka(Math.max(0, bulat(n + delta))).replace(/\./g, ""));
  }

  function simpan() {
    setError(null);
    if (!dipilih) return setError("Pilih barang dulu.");
    if (!(jumlah > 0)) return setError("Isi jumlah lebih dari 0.");
    if (lebih) return;
    const b = dipilih;
    const j = bulat(jumlah);
    startTransition(async () => {
      try {
        const r = await simpanTransaksi({ barangId: b.id, jenis, jumlah: j, tanggal: tgl, keterangan: ket });
        if (!r.ok) return setError(r.error);
      } catch {
        // Isi form tetap ada supaya bisa langsung "Coba lagi".
        return setError(GAGAL_SINYAL);
      }
      setToast(`Tersimpan: ${b.nama} ${jenis} ${angka(j)} ${b.satuan}`);
      setBarangId(null);
      setJumlahStr("1");
      setKet("");
    });
  }

  return (
    <>
      <JudulLayar>Catat transaksi</JudulLayar>

      <div className="grid grid-cols-2 overflow-hidden rounded-panel border-[1.5px] border-ink" role="group" aria-label="Jenis transaksi">
        {(["masuk", "keluar"] as const).map((j) => {
          const aktif = jenis === j;
          const Ikon = j === "masuk" ? ArrowDown : ArrowUp;
          return (
            <button
              key={j}
              type="button"
              aria-pressed={aktif}
              onClick={() => {
                setJenis(j);
                setError(null);
              }}
              className={`flex h-14 items-center justify-center gap-2 text-[17px] font-bold ${
                aktif ? (j === "masuk" ? "bg-brand text-white" : "bg-keluar text-white") : "bg-panel text-ink"
              }`}
            >
              <Ikon size={22} strokeWidth={2.25} aria-hidden />
              {j === "masuk" ? "Masuk" : "Keluar"}
            </button>
          );
        })}
      </div>

      {barang.length === 0 ? (
        <div className={`${cls.kartu} flex flex-col gap-3 p-4`}>
          <p className="text-[16px] font-semibold">Belum ada barang terdaftar</p>
          <p className="text-[14px] text-muted">Daftarkan barang dulu di menu Daftar Barang, lalu stoknya bisa dicatat di sini.</p>
          <Link href="/barang/baru" className={`${cls.tombolSekunder} border-[1.5px] border-brand text-brand`}>
            <Plus size={20} strokeWidth={2.25} aria-hidden />
            Tambah barang
          </Link>
        </div>
      ) : (
        <>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="cari-barang" className={cls.label}>
              Barang
            </label>
            {dipilih ? (
              <div className="flex items-center gap-3 rounded-panel border-[1.5px] border-ink bg-panel px-3.5 py-3">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[17px] font-semibold">{dipilih.nama}</p>
                  <p className="text-[13.5px] text-muted">
                    Stok{" "}
                    <strong className="font-bold text-ink">
                      {angka(dipilih.stok)} {dipilih.satuan}
                    </strong>
                  </p>
                </div>
                <button type="button" onClick={() => setBarangId(null)} className={cls.tombolSekunder}>
                  Ganti
                </button>
              </div>
            ) : (
              <>
                <div className="relative">
                  <Search size={20} strokeWidth={2} className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-muted" aria-hidden />
                  <input
                    id="cari-barang"
                    type="search"
                    value={cari}
                    onChange={(e) => setCari(e.target.value)}
                    placeholder="Cari nama barang"
                    autoComplete="off"
                    className={`${cls.input} h-14 pl-11`}
                  />
                </div>
                {cari.trim() &&
                  (hasil.length === 0 ? (
                    <p className="px-1 text-[14px] text-muted">Tidak ada barang yang cocok.</p>
                  ) : (
                    <ul className={cls.kartu}>
                      {hasil.map((b) => (
                        <li key={b.id} className="border-b border-line-soft last:border-b-0">
                          <button
                            type="button"
                            onClick={() => {
                              setBarangId(b.id);
                              setCari("");
                              setError(null);
                            }}
                            className="flex min-h-16 w-full items-center gap-3 px-3.5 py-3 text-left"
                          >
                            <span className="min-w-0 flex-1 truncate text-[16px] font-semibold">{b.nama}</span>
                            <span className="shrink-0 text-[16px] font-bold">
                              {angka(b.stok)} <span className="text-[13px] font-normal text-muted">{b.satuan}</span>
                            </span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  ))}
              </>
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="jumlah" className={cls.label}>
              Jumlah
            </label>
            <div className="flex h-16 gap-2">
              <button
                type="button"
                aria-label="Kurangi"
                onClick={() => ubahJumlah(-1)}
                className="grid w-16 shrink-0 place-items-center rounded-panel border border-input-border bg-panel"
              >
                <Minus size={26} strokeWidth={2.25} aria-hidden />
              </button>
              <div className="flex min-w-0 flex-1 items-center rounded-panel border-[1.5px] border-ink bg-panel px-3 focus-within:outline-2 focus-within:outline-offset-1 focus-within:outline-ink">
                <input
                  id="jumlah"
                  inputMode="decimal"
                  value={jumlahStr}
                  onChange={(e) => setJumlahStr(e.target.value.replace(/[^\d,.]/g, ""))}
                  onFocus={(e) => e.target.select()}
                  autoComplete="off"
                  className="w-full min-w-0 bg-transparent text-right text-[30px] font-bold outline-none"
                />
                <span className="shrink-0 pl-2 text-[16px] text-muted">{dipilih?.satuan ?? ""}</span>
              </div>
              <button
                type="button"
                aria-label="Tambah"
                onClick={() => ubahJumlah(1)}
                className="grid w-16 shrink-0 place-items-center rounded-panel border border-input-border bg-panel"
              >
                <Plus size={26} strokeWidth={2.25} aria-hidden />
              </button>
            </div>
            {dipilih &&
              Number.isFinite(jumlah) &&
              (lebih ? (
                <PesanError>
                  Melebihi stok. Tersedia hanya {angka(dipilih.stok)} {dipilih.satuan}.
                </PesanError>
              ) : (
                <p className="text-[14px] text-muted">
                  {keluar ? "Sisa setelah keluar" : "Stok setelah masuk"}:{" "}
                  <strong className="font-bold text-ink">
                    {angka(bulat(keluar ? dipilih.stok - jumlah : dipilih.stok + jumlah))} {dipilih.satuan}
                  </strong>
                </p>
              ))}
          </div>

          <Field id="tanggal" label="Tanggal">
            <input id="tanggal" type="date" value={tgl} max={hariIni()} onChange={(e) => setTgl(e.target.value || hariIni())} className={cls.input} />
          </Field>

          <Field id="keterangan" label="Keterangan" opsional>
            <input
              id="keterangan"
              value={ket}
              onChange={(e) => setKet(e.target.value)}
              placeholder="No. WO / peralatan tujuan"
              autoComplete="off"
              className={cls.input}
            />
          </Field>

          {error && (
            <PesanError
              aksi={
                error === GAGAL_SINYAL && (
                  <button
                    type="button"
                    onClick={simpan}
                    className="h-10 shrink-0 rounded-panel border border-error-text bg-panel px-3 text-[14px] font-semibold"
                  >
                    Coba lagi
                  </button>
                )
              }
            >
              {error}
            </PesanError>
          )}
        </>
      )}

      <section className="flex flex-col gap-2">
        <h2 className={cls.seksi}>Terakhir dicatat</h2>
        {terakhir.length === 0 ? (
          <p className={`${cls.kartu} px-3.5 py-4 text-[14px] text-muted`}>Belum ada transaksi.</p>
        ) : (
          <ul className={cls.kartu}>
            {terakhir.map((t) => {
              const k = t.jenis === "keluar";
              return (
                <li key={t.id} className="border-b border-line-soft last:border-b-0">
                  <Link href={`/transaksi/${t.id}`} className="flex min-h-14 items-center gap-3 px-3.5 py-2.5">
                  <span className={`w-[58px] shrink-0 text-[11.5px] font-bold ${k ? "text-keluar" : "text-brand"}`}>{k ? "KELUAR" : "MASUK"}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[15px] font-semibold">{t.barang?.nama}</span>
                    <span className="block truncate text-[12.5px] text-muted">{t.pengguna?.nama}</span>
                  </span>
                  <span className={`shrink-0 text-[16px] font-bold ${k ? "text-keluar" : "text-brand"}`}>
                    {k ? "−" : "+"}
                    {angka(t.jumlah)} <span className="text-[13px] font-normal text-muted">{t.barang?.satuan}</span>
                  </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {toast && (
        <div
          role="status"
          className="fixed right-0 bottom-[calc(68px+81px+8px+env(safe-area-inset-bottom))] left-0 z-20 mx-auto max-w-[480px] px-4"
        >
          <p className="rounded-panel bg-ink px-3.5 py-3 text-[14px] font-semibold text-white">{toast}</p>
        </div>
      )}

      {barang.length > 0 && (
        <AreaTombolBawah>
          <button
            type="button"
            onClick={simpan}
            disabled={pending || lebih}
            className={`${cls.tombolUtama} ${keluar ? "bg-keluar" : "bg-brand hover:bg-brand-hover"}`}
          >
            {pending ? (
              "Menyimpan…"
            ) : (
              <>
                {keluar ? <ArrowUp size={22} strokeWidth={2.25} aria-hidden /> : <ArrowDown size={22} strokeWidth={2.25} aria-hidden />}
                {keluar ? "Simpan barang keluar" : "Simpan barang masuk"}
              </>
            )}
          </button>
        </AreaTombolBawah>
      )}
    </>
  );
}
