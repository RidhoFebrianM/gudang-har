import { Header } from "@/components/header";
import { getPengguna } from "@/lib/pengguna";
import { Konten } from "@/components/konten";

export default async function UtamaLayout({ children }: { children: React.ReactNode }) {
  const pengguna = await getPengguna();
  return (
    <>
      <Header pengguna={pengguna} />
      <Konten>{children}</Konten>
    </>
  );
}
