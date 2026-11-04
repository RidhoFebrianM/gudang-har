import { HeaderTurunan } from "@/components/header-turunan";
import { Konten } from "@/components/konten";
import { ambilBarang } from "../../ambil-barang";
import { FormBarang } from "../../form-barang";

export default async function EditBarangPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const barang = await ambilBarang(id);
  return (
    <>
      <HeaderTurunan kembali={`/barang/${id}`} judul="Edit barang" />
      <Konten>
        <FormBarang barang={barang} />
      </Konten>
    </>
  );
}
