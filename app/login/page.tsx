import Image from "next/image";
import { NAMA_UNIT } from "@/lib/config";
import logo from "@/public/logo-pln-ip.png";
import { TombolPasang } from "@/components/tombol-pasang";
import { FormMasuk } from "./form-masuk";

export default function LoginPage() {
  return (
    <div className="flex min-h-dvh flex-col border-t-4 border-stripe">
      <main className="mx-auto flex w-full max-w-[480px] flex-1 flex-col justify-center gap-6 px-6 py-10">
        <div className="flex flex-col gap-3">
          <Image src={logo} alt="PLN Indonesia Power" width={200} priority />
          <div>
            <h1 className="text-[28px] font-bold tracking-[-0.01em]">Gudang HAR</h1>
            <p className="text-[13.5px] text-muted">Pencatatan barang gudang pemeliharaan · {NAMA_UNIT}</p>
          </div>
        </div>
        <FormMasuk />
        <TombolPasang />
        <p className="text-[13.5px] text-muted">
          Akun dibuat oleh admin gudang. Lupa password atau belum punya akun? Hubungi admin di unit Anda.
        </p>
      </main>
    </div>
  );
}
