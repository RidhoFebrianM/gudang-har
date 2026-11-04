import { notFound } from "next/navigation";
import { num } from "@/lib/format";
import { createClient } from "@/lib/supabase/server";
import type { Barang } from "@/lib/types";

export async function ambilBarang(id: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("stok_barang")
    .select("id, nama, satuan, aktif, stok, status")
    .eq("id", id)
    .maybeSingle();
  // id bukan uuid -> error 22P02 dari Postgres; perlakukan sebagai tidak ditemukan.
  if (error && error.code !== "22P02") throw error;
  if (!data) notFound();
  return { ...data, stok: num(data.stok) } as Barang;
}
