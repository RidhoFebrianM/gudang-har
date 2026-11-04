// Membuat akun pengguna (hanya admin, di laptop admin).
// Pakai: node --env-file=.env.local scripts/buat-akun.mjs <nip> <password> "<nama>" ["<unit>"]
import { createClient } from "@supabase/supabase-js";

const [nip, password, nama, unit = ""] = process.argv.slice(2);
if (!nip || !password || !nama) {
  console.error('Pakai: node --env-file=.env.local scripts/buat-akun.mjs <nip> <password> "<nama>" ["<unit>"]');
  process.exit(1);
}
if (password.length < 8) {
  console.error("Password minimal 8 karakter.");
  process.exit(1);
}

const admin = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SECRET_KEY, {
  auth: { persistSession: false },
});

// Sama dengan nipKeEmail() di lib/config.ts.
const email = `${nip.trim().toLowerCase()}@gudang-har.local`;
const { data, error } = await admin.auth.admin.createUser({ email, password, email_confirm: true });
if (error) {
  console.error("Gagal membuat akun:", error.message);
  process.exit(1);
}

const { error: e2 } = await admin.from("pengguna").insert({ id: data.user.id, nip: nip.trim(), nama, unit });
if (e2) {
  await admin.auth.admin.deleteUser(data.user.id);
  console.error("Gagal menyimpan data pengguna:", e2.message);
  process.exit(1);
}
console.log(`Akun dibuat: ${nama} (NIP ${nip}).`);
