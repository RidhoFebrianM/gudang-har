import Image from "next/image";
import { NAMA_UNIT } from "@/lib/config";
import logo from "@/public/logo-pln-ip-mark.png";
import { TombolAkun } from "./tombol-akun";

type Pengguna = { nama: string; nip: string; unit: string };

export function Header({ pengguna }: { pengguna: Pengguna }) {
  return (
    <header className="relative flex items-center gap-3 border-t-4 border-b border-t-stripe border-b-line bg-panel px-4 py-2.5">
      <Image src={logo} alt="PLN Indonesia Power" width={44} height={44} priority className="size-11 rounded-badge" />
      <div className="min-w-0 flex-1">
        <p className="text-[17px] leading-tight font-bold">Gudang HAR</p>
        <p className="truncate text-[12.5px] text-muted">PLN Indonesia Power · {NAMA_UNIT}</p>
      </div>
      <TombolAkun pengguna={pengguna} />
    </header>
  );
}
