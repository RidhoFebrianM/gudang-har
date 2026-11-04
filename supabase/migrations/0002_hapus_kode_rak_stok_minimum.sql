-- Permintaan pemilik proyek: kode barang, lokasi rak, dan stok minimum dihapus.
-- Tanpa stok minimum, status hanya Aman / Habis. Tanpa kode, nama barang jadi penanda unik
-- supaya barang tidak dobel dan stoknya terpecah.

drop view public.stok_barang;
drop function public.tambah_barang(text, text, text, text, numeric, numeric);
alter table public.barang drop column kode, drop column lokasi_rak, drop column stok_minimum;
create unique index barang_nama_unik on public.barang (lower(nama));

create view public.stok_barang with (security_invoker = true) as
select
  b.*,
  coalesce(s.stok, 0) as stok,
  case when coalesce(s.stok, 0) <= 0 then 'habis' else 'aman' end as status
from public.barang b
left join (
  select barang_id, sum(case when jenis = 'masuk' then jumlah else -jumlah end) as stok
  from public.transaksi
  group by barang_id
) s on s.barang_id = b.id;

revoke all on public.stok_barang from anon, authenticated;
grant select on public.stok_barang to authenticated;

-- Tambah barang + stok awal (sebagai transaksi masuk "Stok awal") dalam satu transaksi.
create function public.tambah_barang(
  p_nama text,
  p_satuan text,
  p_stok_awal numeric default null
) returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  v_id uuid;
begin
  if not public.pengguna_aktif() then
    raise exception 'Akun tidak aktif. Hubungi admin gudang.' using errcode = '42501';
  end if;
  if p_stok_awal is not null and p_stok_awal < 0 then
    raise exception 'Stok awal tidak boleh minus.' using errcode = '22023';
  end if;

  insert into public.barang (nama, satuan, dibuat_oleh)
  values (btrim(p_nama), btrim(p_satuan), auth.uid())
  returning id into v_id;

  if p_stok_awal > 0 then
    insert into public.transaksi (barang_id, jenis, jumlah, keterangan, petugas_id)
    values (v_id, 'masuk', p_stok_awal, 'Stok awal', auth.uid());
  end if;
  return v_id;
end;
$$;

revoke execute on function public.tambah_barang(text, text, numeric) from public, anon;
grant execute on function public.tambah_barang(text, text, numeric) to authenticated;
