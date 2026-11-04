"use client";

import { ArrowDown, ArrowUp, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { hapusTransaksi, ubahTransaksi } from "@/app/(app)/(utama)/transaksi/actions";
import { AreaTombolBawah } from "@/components/area-tombol-bawah";
import { Field } from "@/components/field";
import { PesanError } from "@/components/pesan-error";
import { angka, hariIni, parseAngka, tanggal } from "@/lib/format";
import type { Jenis } from "@/lib/types";
import { cls } from "@/lib/ui";

export type TransaksiUbah = {
  id: string;
  jenis: Jenis;
  jumlah: number;
  tanggal: string;
  keterangan: string | null;
  pengguna: { nama: string } | null;
  barang: { id: string; nama: string; satuan: string; stok: number };
};

const GAGAL_SINYAL = "Gagal menyimpan. Periksa sinyal lalu coba lagi.";
const efek = (jenis: Jenis, n: number) => (jenis === "masuk" ? n : -n);

export function FormUbahTransaksi({ t, kembali }: { t: TransaksiUbah; kembali: string }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [jenis, setJenis] = useState<Jenis>(t.jenis);
  const [jumlahStr, setJumlahStr] = useState(angka(t.jumlah).replace(/\./g, ""));
  const [tgl, setTgl] = useState(t.tanggal);
  const [ket, setKet] = useState(t.keterangan ?? "");
  const [error, setError] = useState<string | null>(null);

  const { barang: b } = t;
  const jumlah = parseAngka(jumlahStr);
  // Stok kalau perubahan ini disimpan: buang efek lama, pasang efek baru.
  const stokBaru = Math.round((b.stok - efek(t.jenis, t.jumlah) + efek(jenis, jumlah)) * 1000) / 1000;

  function jalankan(aksi: () => Promise<{ ok: true } | { ok: false; error: string }>) {
    setError(null);
    startTransition(async () => {
      try {
        const r = await aksi();
        if (!r.ok) return setError(r.error);
      } catch {
        return setError(GAGAL_SINYAL);
      }
      router.replace(kembali);
    });
  }

  function simpan() {
    if (!(jumlah > 0)) return setError("Isi jumlah lebih dari 0.");
    jalankan(() => ubahTransaksi(t.id, { jenis, jumlah, tanggal: tgl, keterangan: ket }));
  }

  function hapus() {
    const teks = `${t.jenis === "masuk" ? "masuk" : "keluar"} ${angka(t.jumlah)} ${b.satuan} ${b.nama}`;
    if (confirm(`Hapus transaksi ${teks}? Data yang dihapus tidak bisa dikembalikan.`)) jalankan(() => hapusTransaksi(t.id));
  }

  return (
    <>
      <section className={`${cls.kartu} px-3.5 py-3`}>
        <p className="truncate text-[17px] font-semibold">{b.nama}</p>
        <p className="text-[13.5px] text-muted">
          Dicatat {tanggal(t.tanggal)} · {t.pengguna?.nama ?? "–"} · Stok sekarang{" "}
          <strong className="font-bold text-ink">
            {angka(b.stok)} {b.satuan}
          </strong>
        </p>
      </section>

      <div className="grid grid-cols-2 overflow-hidden rounded-panel border-[1.5px] border-ink" role="group" aria-label="Jenis transaksi">
        {(["masuk", "keluar"] as const).map((j) => {
          const aktif = jenis === j;
          const Ikon = j === "masuk" ? ArrowDown : ArrowUp;
          return (
            <button
              key={j}
              type="button"
              aria-pressed={aktif}
              onClick={() => setJenis(j)}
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

      <Field id="jumlah" label="Jumlah">
        <div className="flex h-16 items-center rounded-panel border-[1.5px] border-ink bg-panel px-3">
          <input
            id="jumlah"
            inputMode="decimal"
            value={jumlahStr}
            onChange={(e) => setJumlahStr(e.target.value.replace(/[^\d,.]/g, ""))}
            onFocus={(e) => e.target.select()}
            autoComplete="off"
            className="w-full min-w-0 bg-transparent text-right text-[30px] font-bold outline-none"
          />
          <span className="shrink-0 pl-2 text-[16px] text-muted">{b.satuan}</span>
        </div>
        {Number.isFinite(jumlah) &&
          (stokBaru < 0 ? (
            <PesanError>Stok jadi minus ({angka(stokBaru)} {b.satuan}). Kurangi jumlahnya.</PesanError>
          ) : (
            <p className="text-[14px] text-muted">
              Stok setelah diubah:{" "}
              <strong className="font-bold text-ink">
                {angka(stokBaru)} {b.satuan}
              </strong>
            </p>
          ))}
      </Field>

      <Field id="tanggal" label="Tanggal">
        <input id="tanggal" type="date" value={tgl} max={hariIni()} onChange={(e) => setTgl(e.target.value || t.tanggal)} className={cls.input} />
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

      {error && <PesanError>{error}</PesanError>}

      <AreaTombolBawah>
        <div className="grid grid-cols-[auto_1fr] gap-3">
          <button
            type="button"
            onClick={hapus}
            disabled={pending}
            className="flex h-14 items-center justify-center gap-2 rounded-panel border-[1.5px] border-keluar bg-panel px-4 text-[17px] font-bold text-keluar disabled:opacity-60"
          >
            <Trash2 size={20} strokeWidth={2.25} aria-hidden />
            Hapus
          </button>
          <button type="button" onClick={simpan} disabled={pending || stokBaru < 0} className={`${cls.tombolUtama} bg-brand hover:bg-brand-hover`}>
            {pending ? "Menyimpan…" : "Simpan perubahan"}
          </button>
        </div>
      </AreaTombolBawah>
    </>
  );
}
