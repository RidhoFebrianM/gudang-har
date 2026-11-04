import { angka } from "@/lib/format";
import type { Jenis } from "@/lib/types";

// Jumlah bertanda + label jenis (PRD 9.1 "Penanda jenis transaksi").
export function JumlahBertanda({ jenis, jumlah, satuan }: { jenis: Jenis; jumlah: number; satuan: string }) {
  const keluar = jenis === "keluar";
  return (
    <div className="flex shrink-0 flex-col items-end">
      <span className={`text-[16px] font-bold ${keluar ? "text-keluar" : "text-brand"}`}>
        {keluar ? "−" : "+"}
        {angka(jumlah)} <span className="text-[13px] font-normal text-muted">{satuan}</span>
      </span>
      <span className={`text-[11.5px] font-bold ${keluar ? "text-keluar" : "text-brand"}`}>{keluar ? "KELUAR" : "MASUK"}</span>
    </div>
  );
}
