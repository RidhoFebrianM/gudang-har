-- Gudang HAR: skema awal. Database dimulai kosong (tanpa seed).

create table public.pengguna (
  id uuid primary key references auth.users (id) on delete cascade,
  nip text not null unique,
  nama text not null,
  unit text not null default '',
  aktif boolean not null default true
);

create table public.barang (
  id uuid primary key default gen_random_uuid(),
  kode text not null check (btrim(kode) <> ''),
  nama text not null check (btrim(nama) <> ''),
  satuan text not null check (btrim(satuan) <> ''),
  lokasi_rak text,
  stok_minimum numeric check (stok_minimum >= 0),
  aktif boolean not null default true,
  dibuat_oleh uuid not null default auth.uid() references public.pengguna (id),
  dibuat_pada timestamptz not null default now()
);
-- Kode unik tanpa membedakan huruf besar/kecil ("brg-01" = "BRG-01").
create unique index barang_kode_unik on public.barang (lower(kode));

create table public.transaksi (
  id uuid primary key default gen_random_uuid(),
  barang_id uuid not null references public.barang (id) on delete restrict,
  jenis text not null check (jenis in ('masuk', 'keluar')),
  jumlah numeric not null check (jumlah > 0),
  tanggal date not null default (now() at time zone 'Asia/Jakarta')::date,
  keterangan text,
  petugas_id uuid not null references public.pengguna (id),
  dibuat_pada timestamptz not null default now()
);
create index transaksi_barang_idx on public.transaksi (barang_id, tanggal desc, dibuat_pada desc);
create index transaksi_tanggal_idx on public.transaksi (tanggal desc, dibuat_pada desc);

-- Stok = total masuk − total keluar. Tidak ada kolom stok yang bisa diedit.
create view public.stok_barang with (security_invoker = true) as
select
  b.*,
  coalesce(s.stok, 0) as stok,
  case
    when coalesce(s.stok, 0) <= 0 then 'habis'
    when b.stok_minimum is not null and coalesce(s.stok, 0) <= b.stok_minimum then 'menipis'
    else 'aman'
  end as status
from public.barang b
left join (
  select barang_id, sum(case when jenis = 'masuk' then jumlah else -jumlah end) as stok
  from public.transaksi
  group by barang_id
) s on s.barang_id = b.id;

-- Akses ------------------------------------------------------------------

create function public.pengguna_aktif() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.pengguna where id = auth.uid() and aktif);
$$;

alter table public.pengguna enable row level security;
alter table public.barang enable row level security;
alter table public.transaksi enable row level security;

revoke all on public.pengguna, public.barang, public.transaksi, public.stok_barang from anon, authenticated;
grant select on public.pengguna, public.barang, public.transaksi, public.stok_barang to authenticated;
-- Edit barang: hanya kolom data barang; jejak pembuat tidak bisa diubah. Tambah barang lewat tambah_barang().
grant update (kode, nama, satuan, lokasi_rak, stok_minimum, aktif) on public.barang to authenticated;
-- Transaksi tidak punya grant insert/update/delete: tulis hanya lewat catat_transaksi(), tidak bisa dihapus.

create policy "pengguna aktif membaca pengguna" on public.pengguna for select to authenticated using (public.pengguna_aktif());
create policy "pengguna aktif membaca barang" on public.barang for select to authenticated using (public.pengguna_aktif());
create policy "pengguna aktif mengubah barang" on public.barang for update to authenticated using (public.pengguna_aktif()) with check (public.pengguna_aktif());
create policy "pengguna aktif membaca transaksi" on public.transaksi for select to authenticated using (public.pengguna_aktif());

-- Format angka Indonesia untuk pesan error: 3.50 -> "3,5".
create function public.angka_id(n numeric) returns text
language sql immutable set search_path = '' as $$
  select replace(trim_scale(n)::text, '.', ',');
$$;

-- Satu-satunya jalan menulis transaksi. Baris barang dikunci supaya dua input
-- keluar bersamaan tidak membuat stok minus.
create function public.catat_transaksi(
  p_barang_id uuid,
  p_jenis text,
  p_jumlah numeric,
  p_tanggal date default null,
  p_keterangan text default null
) returns public.transaksi
language plpgsql security definer set search_path = '' as $$
declare
  v_barang public.barang;
  v_stok numeric;
  v_baris public.transaksi;
begin
  if not public.pengguna_aktif() then
    raise exception 'Akun tidak aktif. Hubungi admin gudang.' using errcode = '42501';
  end if;
  if p_jenis not in ('masuk', 'keluar') then
    raise exception 'Jenis transaksi tidak dikenal.' using errcode = '22023';
  end if;
  if p_jumlah is null or p_jumlah <= 0 then
    raise exception 'Jumlah harus lebih dari 0.' using errcode = '22023';
  end if;

  select * into v_barang from public.barang where id = p_barang_id for update;
  if not found then
    raise exception 'Barang tidak ditemukan.' using errcode = 'P0002';
  end if;
  if not v_barang.aktif then
    raise exception 'Barang sudah dinonaktifkan.' using errcode = '22023';
  end if;

  if p_jenis = 'keluar' then
    select coalesce(sum(case when jenis = 'masuk' then jumlah else -jumlah end), 0)
      into v_stok from public.transaksi where barang_id = p_barang_id;
    if p_jumlah > v_stok then
      raise exception 'Melebihi stok. Tersedia hanya % %.', public.angka_id(v_stok), v_barang.satuan
        using errcode = 'P0001', hint = 'STOK_KURANG';
    end if;
  end if;

  insert into public.transaksi (barang_id, jenis, jumlah, tanggal, keterangan, petugas_id)
  values (
    p_barang_id, p_jenis, p_jumlah,
    coalesce(p_tanggal, (now() at time zone 'Asia/Jakarta')::date),
    nullif(btrim(p_keterangan), ''),
    auth.uid()
  )
  returning * into v_baris;
  return v_baris;
end;
$$;

-- Tambah barang + stok awal (sebagai transaksi masuk "Stok awal") dalam satu transaksi.
create function public.tambah_barang(
  p_kode text,
  p_nama text,
  p_satuan text,
  p_lokasi_rak text default null,
  p_stok_minimum numeric default null,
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

  insert into public.barang (kode, nama, satuan, lokasi_rak, stok_minimum, dibuat_oleh)
  values (btrim(p_kode), btrim(p_nama), btrim(p_satuan), nullif(btrim(p_lokasi_rak), ''), p_stok_minimum, auth.uid())
  returning id into v_id;

  if p_stok_awal > 0 then
    insert into public.transaksi (barang_id, jenis, jumlah, keterangan, petugas_id)
    values (v_id, 'masuk', p_stok_awal, 'Stok awal', auth.uid());
  end if;
  return v_id;
end;
$$;

revoke execute on function public.pengguna_aktif(), public.catat_transaksi(uuid, text, numeric, date, text),
  public.tambah_barang(text, text, text, text, numeric, numeric) from public, anon;
grant execute on function public.pengguna_aktif(), public.catat_transaksi(uuid, text, numeric, date, text),
  public.tambah_barang(text, text, text, text, numeric, numeric) to authenticated;
