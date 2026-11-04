"use server";

import { revalidatePath } from "next/cache";
import { getPengguna } from "@/lib/pengguna";
import { createClient } from "@/lib/supabase/server";
import type { Jenis } from "@/lib/types";

export type InputTransaksi = {
  barangId: string;
  jenis: Jenis;
  jumlah: number;
  tanggal: string;
  keterangan: string;
};

export async function simpanTransaksi(i: InputTransaksi): Promise<{ ok: true } | { ok: false; error: string }> {
  await getPengguna();
  if (!i.barangId) return { ok: false, error: "Pilih barang dulu." };
  if (!(i.jumlah > 0)) return { ok: false, error: "Jumlah harus lebih dari 0." };
  if (!/^\d{4}-\d{2}-\d{2}$/.test(i.tanggal)) return { ok: false, error: "Tanggal tidak valid." };

  // Validasi stok final ada di database (catat_transaksi), atomik.
  const supabase = await createClient();
  const { error } = await supabase.rpc("catat_transaksi", {
    p_barang_id: i.barangId,
    p_jenis: i.jenis,
    p_jumlah: i.jumlah,
    p_tanggal: i.tanggal,
    p_keterangan: i.keterangan,
  });
  if (error) return { ok: false, error: error.message };
  revalidatePath("/", "layout");
  return { ok: true };
}

type Hasil = { ok: true } | { ok: false; error: string };

// Ubah/hapus: cek stok tidak minus dilakukan di database (ubah_transaksi / hapus_transaksi), atomik.
export async function ubahTransaksi(id: string, i: Omit<InputTransaksi, "barangId">): Promise<Hasil> {
  await getPengguna();
  if (!(i.jumlah > 0)) return { ok: false, error: "Jumlah harus lebih dari 0." };
  if (!/^\d{4}-\d{2}-\d{2}$/.test(i.tanggal)) return { ok: false, error: "Tanggal tidak valid." };

  const supabase = await createClient();
  const { error } = await supabase.rpc("ubah_transaksi", {
    p_id: id,
    p_jenis: i.jenis,
    p_jumlah: i.jumlah,
    p_tanggal: i.tanggal,
    p_keterangan: i.keterangan,
  });
  if (error) return { ok: false, error: error.message };
  revalidatePath("/", "layout");
  return { ok: true };
}

export async function hapusTransaksi(id: string): Promise<Hasil> {
  await getPengguna();
  const supabase = await createClient();
  const { error } = await supabase.rpc("hapus_transaksi", { p_id: id });
  if (error) return { ok: false, error: error.message };
  revalidatePath("/", "layout");
  return { ok: true };
}
