"use client";

import { Search } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { BadgeStatus } from "@/components/badge-status";
import { JudulLayar } from "@/components/judul-layar";
import { angka } from "@/lib/format";
import type { Barang } from "@/lib/types";
import { cls } from "@/lib/ui";

type Filter = "semua" | "habis";

export function DaftarBarang({ barang, filterAwal }: { barang: Barang[]; filterAwal: Filter }) {
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<Filter>(filterAwal);

  const jumlahHabis = barang.filter((b) => b.aktif && b.status === "habis").length;
  const s = q.trim().toLowerCase();
  const tampil = barang.filter(
    (b) => b.nama.toLowerCase().includes(s) && (filter === "semua" || (b.aktif && b.status === "habis")),
  );

  const chips: [Filter, string][] = [
    ["semua", "Semua"],
    ["habis", `Habis (${jumlahHabis})`],
  ];

  return (
    <>
      <JudulLayar kanan={`${tampil.length} dari ${barang.length} barang`}>Daftar Barang</JudulLayar>
      <div className="relative">
        <Search size={20} strokeWidth={2} className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-muted" aria-hidden />
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Cari nama barang"
          aria-label="Cari nama barang"
          className={`${cls.input} pl-11`}
        />
      </div>
      <div className="-mx-4 flex gap-2 overflow-x-auto px-4">
        {chips.map(([f, label]) => (
          <button
            key={f}
            type="button"
            aria-pressed={filter === f}
            onClick={() => setFilter(f)}
            className={`h-10 shrink-0 rounded-panel px-3.5 text-[14px] ${
              filter === f ? "bg-ink font-semibold text-white" : "border border-input-border bg-panel font-medium"
            }`}
          >
            {label}
          </button>
        ))}
      </div>
      {tampil.length === 0 ? (
        <p className="py-6 text-center text-[14px] text-muted">Tidak ada barang yang cocok.</p>
      ) : (
        <ul className={cls.kartu}>
          {tampil.map((b) => (
            <li key={b.id} className="border-b border-line-soft last:border-b-0">
              <BarisBarang b={b} />
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

function BarisBarang({ b }: { b: Barang }) {
  return (
    <Link href={`/barang/${b.id}`} className="flex min-h-16 items-center gap-3 px-3.5 py-3">
      <div className="min-w-0 flex-1">
        <p className={`truncate text-[16px] font-semibold ${b.aktif ? "" : "text-muted"}`}>{b.nama}</p>
      </div>
      <div className="flex shrink-0 flex-col items-end gap-0.5">
        <span className="text-[18px] font-bold">
          {angka(b.stok)} <span className="text-[13px] font-normal text-muted">{b.satuan}</span>
        </span>
        {b.aktif ? <BadgeStatus status={b.status} /> : <span className="text-[12px] font-semibold text-muted">Nonaktif</span>}
      </div>
    </Link>
  );
}
