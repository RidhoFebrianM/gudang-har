"use server";

import { redirect } from "next/navigation";
import { nipKeEmail } from "@/lib/config";
import { createClient } from "@/lib/supabase/server";

export type StateMasuk = { error?: string; nip?: string };

export async function masuk(_: StateMasuk, fd: FormData): Promise<StateMasuk> {
  const nip = String(fd.get("nip") ?? "").trim();
  const password = String(fd.get("password") ?? "");
  if (!nip || !password) return { error: "Isi NIP/username dan password.", nip };

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword({ email: nipKeEmail(nip), password });
  if (error) {
    return {
      error: error.code === "invalid_credentials" ? "NIP/username atau password salah." : "Gagal masuk. Periksa sinyal lalu coba lagi.",
      nip,
    };
  }

  // RLS hanya mengizinkan pengguna aktif membaca tabel pengguna, jadi akun nonaktif mendapat null di sini.
  const { data: p } = await supabase.from("pengguna").select("aktif").eq("id", data.user.id).maybeSingle();
  if (!p?.aktif) {
    await supabase.auth.signOut();
    return { error: "Akun tidak aktif. Hubungi admin di unit Anda.", nip };
  }
  redirect("/transaksi");
}

export async function keluar() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}
