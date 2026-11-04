import { ChevronLeft } from "lucide-react";
import Link from "next/link";

// Header layar turunan (PRD 9.1): kembali · judul · aksi sekunder.
export function HeaderTurunan({ kembali, judul, kanan }: { kembali: string; judul: string; kanan?: React.ReactNode }) {
  return (
    <header className="flex items-center gap-2 border-t-4 border-b border-t-stripe border-b-line bg-panel px-2 py-1.5">
      <Link href={kembali} aria-label="Kembali" className="grid size-12 place-items-center rounded-panel">
        <ChevronLeft size={26} strokeWidth={2} aria-hidden />
      </Link>
      <h1 className="flex-1 truncate text-[17px] font-bold">{judul}</h1>
      {kanan}
    </header>
  );
}
