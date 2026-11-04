import { HeaderTurunan } from "@/components/header-turunan";
import { Konten } from "@/components/konten";
import { FormBarang } from "../form-barang";

export default function TambahBarangPage() {
  return (
    <>
      <HeaderTurunan kembali="/barang" judul="Tambah barang" />
      <Konten>
        <FormBarang />
      </Konten>
    </>
  );
}
