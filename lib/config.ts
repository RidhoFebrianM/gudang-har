// Satu tempat untuk nama unit (PRD: header, login, kop laporan).
export const NAMA_UNIT = process.env.NEXT_PUBLIC_NAMA_UNIT || "Nama Unit";

// Login memakai NIP; Supabase Auth butuh email, jadi NIP dipetakan ke alamat internal.
export const nipKeEmail = (nip: string) => `${nip.trim().toLowerCase()}@gudang-har.local`;
