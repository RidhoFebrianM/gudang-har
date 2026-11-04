import { redirect } from "next/navigation";
import { cache } from "react";
import { createClient } from "@/lib/supabase/server";

// cache(): layout dan halaman dalam satu request berbagi satu query.
export const getPengguna = cache(async () => {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  if (!data?.claims) redirect("/login");

  const { data: pengguna } = await supabase
    .from("pengguna")
    .select("id, nama, nip, unit, aktif")
    .eq("id", data.claims.sub)
    .maybeSingle();
  if (!pengguna?.aktif) redirect("/keluar");
  return pengguna as { id: string; nama: string; nip: string; unit: string; aktif: boolean };
});
