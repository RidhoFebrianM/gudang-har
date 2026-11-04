"use client";

import { Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { AreaTombolBawah } from "@/components/area-tombol-bawah";
import { Field } from "@/components/field";
import { PesanError } from "@/components/pesan-error";
import type { Barang } from "@/lib/types";
import { cls } from "@/lib/ui";
import { hapusBarang, tambahBarang, ubahBarang, type HasilBarang } from "./actions";

const SATUAN = ["pcs", "meter", "liter", "set", "roll", "kg"];
const GAGAL_SINYAL = "Gagal menyimpan. Periksa sinyal lalu coba lagi.";

export function FormBarang({ barang }: { barang?: Barang }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [satuan, setSatuan] = useState(barang?.satuan ?? "");

  function kirim(form: HTMLFormElement) {
    const fd = new FormData(form);
    setError(null);
    startTransition(async () => {
      let hasil: HasilBarang;
      try {
        hasil = barang ? await ubahBarang(barang.id, fd) : await tambahBarang(fd);
      } catch {
        // Isi form tetap ada: input tidak direset saat gagal.
        setError(GAGAL_SINYAL);
        return;
      }
      if (!hasil.ok) return setError(hasil.error);
      router.replace(`/barang/${hasil.id}`);
    });
  }

  return (
    <form
      id="form-barang"
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        kirim(e.currentTarget);
      }}
      className="flex flex-col gap-4"
    >
      <Field id="nama" label="Nama barang">
        <input id="nama" name="nama" defaultValue={barang?.nama} autoComplete="off" className={cls.input} />
      </Field>
      <Field id="satuan" label="Satuan">
        <input
          id="satuan"
          name="satuan"
          value={satuan}
          onChange={(e) => setSatuan(e.target.value)}
          autoCapitalize="none"
          autoComplete="off"
          placeholder="Pilih di bawah atau ketik sendiri"
          className={cls.input}
        />
        <div className="flex flex-wrap gap-2 pt-1">
          {SATUAN.map((s) => (
            <button
              key={s}
              type="button"
              aria-pressed={satuan === s}
              onClick={() => setSatuan(s)}
              className={`h-10 rounded-panel px-3.5 text-[14px] ${
                satuan === s ? "bg-ink font-semibold text-white" : "border border-input-border bg-panel font-medium"
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </Field>
      {barang ? (
        <>
          <label className={`${cls.kartu} flex min-h-14 items-center gap-3 px-3.5 py-3`}>
            <input type="checkbox" name="aktif" defaultChecked={barang.aktif} className="size-6 accent-brand" />
            <span className="flex-1">
              <span className="block text-[16px] font-semibold">Barang aktif</span>
              <span className="block text-[13px] text-muted">Barang nonaktif tidak muncul di pencarian Transaksi.</span>
            </span>
          </label>
          <p className="text-[13px] text-muted">Stok tidak bisa diubah di sini. Stok hanya berubah lewat transaksi masuk/keluar.</p>
          <button
            type="button"
            disabled={pending}
            onClick={() => {
              if (!confirm(`Hapus barang ${barang.nama}? Data yang dihapus tidak bisa dikembalikan.`)) return;
              setError(null);
              startTransition(async () => {
                try {
                  const r = await hapusBarang(barang.id);
                  if (!r.ok) return setError(r.error);
                } catch {
                  return setError(GAGAL_SINYAL);
                }
                router.replace("/barang");
              });
            }}
            className={`${cls.tombolSekunder} w-full border-[1.5px] border-keluar text-keluar disabled:opacity-60`}
          >
            <Trash2 size={20} strokeWidth={2.25} aria-hidden />
            Hapus barang
          </button>
        </>
      ) : (
        <Field id="stok_awal" label="Stok awal" opsional hint={'Jumlah yang ada sekarang. Dicatat sebagai transaksi masuk "Stok awal".'}>
          <input id="stok_awal" name="stok_awal" inputMode="decimal" autoComplete="off" className={cls.input} />
        </Field>
      )}

      {error && (
        <PesanError
          aksi={
            error === GAGAL_SINYAL && (
              <button type="submit" className="h-10 shrink-0 rounded-panel border border-error-text bg-panel px-3 text-[14px] font-semibold">
                Coba lagi
              </button>
            )
          }
        >
          {error}
        </PesanError>
      )}

      <AreaTombolBawah>
        <button type="submit" form="form-barang" disabled={pending} className={`${cls.tombolUtama} bg-brand hover:bg-brand-hover`}>
          {pending ? "Menyimpan…" : barang ? "Simpan perubahan" : "Simpan barang"}
        </button>
      </AreaTombolBawah>
    </form>
  );
}
