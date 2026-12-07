import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

// Dipanggil Vercel Cron sekali sehari (vercel.json) supaya Supabase gratis tidak menjeda proyek.
export async function GET() {
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    { auth: { persistSession: false } },
  );
  const { error } = await supabase.rpc("ping");
  if (error) return NextResponse.json({ ok: false, pesan: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
