"use client";

import { ArrowDownUp, FileText, Package } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const MENU = [
  { href: "/transaksi", label: "Transaksi", Ikon: ArrowDownUp },
  { href: "/barang", label: "Daftar Barang", Ikon: Package },
  { href: "/laporan", label: "Laporan", Ikon: FileText },
];

export function BottomNav() {
  const path = usePathname();

  return (
    <nav
      aria-label="Menu utama"
      className="fixed right-0 bottom-0 left-0 z-10 mx-auto max-w-[480px] border-t border-line bg-panel pb-[env(safe-area-inset-bottom)]"
    >
      <ul className="grid h-[68px] grid-cols-3">
        {MENU.map(({ href, label, Ikon }) => {
          const aktif = path === href || path.startsWith(`${href}/`);
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={aktif ? "page" : undefined}
                className={`flex h-full flex-col items-center justify-center gap-1 border-t-[3px] text-[12.5px] ${
                  aktif ? "border-brand font-bold text-brand" : "border-transparent font-medium text-muted"
                }`}
              >
                <Ikon size={24} strokeWidth={2} aria-hidden />
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
