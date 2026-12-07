-- Dipanggil cron harian Vercel (/api/jaga-aktif) supaya proyek Supabase gratis tidak dijeda karena 7 hari sepi.
-- Hanya mengembalikan 1: tidak membaca tabel apa pun.
create function public.ping() returns int
language sql stable set search_path = '' as $$ select 1 $$;

revoke execute on function public.ping() from public;
grant execute on function public.ping() to anon, authenticated;
