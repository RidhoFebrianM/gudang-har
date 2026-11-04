"use client";

import { User } from "lucide-react";
import { useState } from "react";
import { keluar } from "@/app/login/actions";
import { TombolPasang } from "./tombol-pasang";

type Pengguna = { nama: string; nip: string; unit: string };

export function TombolAkun({ pengguna }: { pengguna: Pengguna }) {
  const [buka, setBuka] = useState(false);

  return (
    <>
      <button
        type="button"
        aria-label="Akun"
        aria-expanded={buka}
        aria-controls="panel-akun"
        onClick={() => setBuka(!buka)}
        className={`grid size-11 place-items-center rounded-panel border ${buka ? "border-[1.5px] border-ink" : "border-line"}`}
      >
        <User size={22} strokeWidth={2} aria-hidden />
      </button>
      {buka && (
        <div id="panel-akun" className="absolute top-full right-0 left-0 z-20 border-b border-line bg-panel px-4 py-3">
          <p className="text-[16px] font-semibold">{pengguna.nama}</p>
          <p className="text-[13.5px] text-muted">
            NIP {pengguna.nip}
            {pengguna.unit && ` · ${pengguna.unit}`}
          </p>
          <div className="mt-3">
            <TombolPasang />
          </div>
          <form action={keluar} className="mt-3">
            <button type="submit" className="h-12 w-full rounded-panel border border-input-border bg-panel text-[16px] font-semibold">
              Keluar dari akun
            </button>
          </form>
        </div>
      )}
    </>
  );
}
