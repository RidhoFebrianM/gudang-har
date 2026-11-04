-- Permintaan pemilik proyek: transaksi bisa diubah/dihapus, barang bisa dihapus.
-- Pengaman: stok tidak boleh jadi minus; barang yang masih punya transaksi tidak bisa dihapus (FK restrict).

-- Stok barang sekarang; dipakai setelah ubah/hapus untuk memastikan tidak minus.
create function public.stok_sekarang(p_barang_id uuid) returns numeric
language sql stable set search_path = '' as $$
  select coalesce(sum(case when jenis = 'masuk' then jumlah else -jumlah end), 0)
  from public.transaksi where barang_id = p_barang_id;
$$;

-- Barang tidak bisa diganti di sini: kalau salah barang, hapus lalu catat ulang.
create function public.ubah_transaksi(
  p_id uuid,
  p_jenis text,
  p_jumlah numeric,
  p_tanggal date,
  p_keterangan text default null
) returns public.transaksi
language plpgsql security definer set search_path = '' as $$
declare
  v_barang public.barang;
  v_baris public.transaksi;
  v_stok numeric;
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
  if p_tanggal is null then
    raise exception 'Tanggal wajib diisi.' using errcode = '22023';
  end if;

  -- Kunci baris barang (urutan kunci sama dengan catat_transaksi).
  select b.* into v_barang from public.barang b
    join public.transaksi t on t.barang_id = b.id where t.id = p_id for update of b;
  if not found then
    raise exception 'Transaksi tidak ditemukan.' using errcode = 'P0002';
  end if;

  update public.transaksi
     set jenis = p_jenis, jumlah = p_jumlah, tanggal = p_tanggal, keterangan = nullif(btrim(p_keterangan), '')
   where id = p_id
  returning * into v_baris;

  v_stok := public.stok_sekarang(v_barang.id);
  if v_stok < 0 then
    raise exception 'Tidak bisa disimpan: stok % jadi minus (%).', v_barang.nama, public.angka_id(v_stok)
      using errcode = 'P0001', hint = 'STOK_KURANG';
  end if;
  return v_baris;
end;
$$;

create function public.hapus_transaksi(p_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare
  v_barang public.barang;
  v_stok numeric;
begin
  if not public.pengguna_aktif() then
    raise exception 'Akun tidak aktif. Hubungi admin gudang.' using errcode = '42501';
  end if;

  select b.* into v_barang from public.barang b
    join public.transaksi t on t.barang_id = b.id where t.id = p_id for update of b;
  if not found then
    raise exception 'Transaksi tidak ditemukan.' using errcode = 'P0002';
  end if;

  delete from public.transaksi where id = p_id;

  v_stok := public.stok_sekarang(v_barang.id);
  if v_stok < 0 then
    raise exception 'Tidak bisa dihapus: stok % jadi minus (%). Barangnya sudah keluar.', v_barang.nama, public.angka_id(v_stok)
      using errcode = 'P0001', hint = 'STOK_KURANG';
  end if;
end;
$$;

revoke execute on function public.stok_sekarang(uuid), public.ubah_transaksi(uuid, text, numeric, date, text),
  public.hapus_transaksi(uuid) from public, anon;
grant execute on function public.stok_sekarang(uuid), public.ubah_transaksi(uuid, text, numeric, date, text),
  public.hapus_transaksi(uuid) to authenticated;

-- Hapus barang: hanya yang belum punya transaksi (FK on delete restrict -> error 23503).
grant delete on public.barang to authenticated;
create policy "pengguna aktif menghapus barang" on public.barang for delete to authenticated using (public.pengguna_aktif());
