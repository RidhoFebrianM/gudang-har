export type StatusStok = "aman" | "habis";

// Baris dari view stok_barang.
export type Barang = {
  id: string;
  nama: string;
  satuan: string;
  aktif: boolean;
  stok: number;
  status: StatusStok;
};

export type Jenis = "masuk" | "keluar";

export type Transaksi = {
  id: string;
  jenis: Jenis;
  jumlah: number;
  tanggal: string;
  keterangan: string | null;
  dibuat_pada: string;
  pengguna: { nama: string } | null;
  barang?: { nama: string; satuan: string } | null;
};

export type BarisLaporan = Transaksi & { barang: { nama: string; satuan: string } | null };
