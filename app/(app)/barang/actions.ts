"use server";

import { revalidatePath } from "next/cache";
import { getPengguna } from "@/lib/pengguna";
import { createClient } from "@/lib/supabase/server";

export type HasilBarang = { ok: true; id: string } | { ok: false; error: string };

const teks = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();

// Angka opsional: kosong -> null; selain itu harus >= 0. Koma desimal diterima.
function angkaOpsional(fd: FormData, k: string): number | null | undefined {
  const s = teks(fd, k);
  if (!s) return null;
  const n = Number(s.replace(",", "."));
  return Number.isFinite(n) && n >= 0 ? n : undefined;
}

function baca(fd: FormData) {
  const d = {
    nama: teks(fd, "nama"),
    satuan: teks(fd, "satuan"),
    stok_awal: angkaOpsional(fd, "stok_awal"),
  };
  const error =
    (!d.nama && "Nama barang wajib diisi.") ||
    (!d.satuan && "Satuan wajib dipilih.") ||
    (d.stok_awal === undefined && "Stok awal harus angka 0 atau lebih.") ||
    null;
  return { d, error };
}

function pesanDb(e: { code?: string; message: string }, nama: string) {
  return e.code === "23505" ? `Barang "${nama}" sudah ada. Cari di Daftar Barang.` : e.message;
}

export async function tambahBarang(fd: FormData): Promise<HasilBarang> {
  await getPengguna();
  const { d, error } = baca(fd);
  if (error) return { ok: false, error };

  const supabase = await createClient();
  const { data: id, error: e } = await supabase.rpc("tambah_barang", {
    p_nama: d.nama,
    p_satuan: d.satuan,
    p_stok_awal: d.stok_awal,
  });
  if (e) return { ok: false, error: pesanDb(e, d.nama) };
  revalidatePath("/", "layout");
  return { ok: true, id };
}

// Hanya barang tanpa transaksi; FK restrict di database menolak sisanya (23503).
export async function hapusBarang(id: string): Promise<{ ok: true } | { ok: false; error: string }> {
  await getPengguna();
  const supabase = await createClient();
  const { error, count } = await supabase.from("barang").delete({ count: "exact" }).eq("id", id);
  if (error) {
    return {
      ok: false,
      error:
        error.code === "23503"
          ? "Barang ini masih punya riwayat transaksi. Hapus semua transaksinya dulu, atau nonaktifkan barangnya."
          : error.message,
    };
  }
  if (!count) return { ok: false, error: "Barang tidak ditemukan." };
  revalidatePath("/", "layout");
  return { ok: true };
}

export async function ubahBarang(id: string, fd: FormData): Promise<HasilBarang> {
  await getPengguna();
  const { d, error } = baca(fd);
  if (error) return { ok: false, error };

  const supabase = await createClient();
  const { error: e } = await supabase
    .from("barang")
    .update({
      nama: d.nama,
      satuan: d.satuan,
      aktif: fd.get("aktif") === "on",
    })
    .eq("id", id);
  if (e) return { ok: false, error: pesanDb(e, d.nama) };
  revalidatePath("/", "layout");
  return { ok: true, id };
}
