"use client";

import { Download } from "lucide-react";
import { useEffect, useState } from "react";
import { cls } from "@/lib/ui";

// Event bawaan Chrome/Android untuk memasang PWA; belum ada di tipe DOM standar.
type PromptPasang = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };

// Tombol "Download aplikasi". Android/Chrome: jendela pasang bawaan.
// iPhone & browser lain tidak punya jendela itu, jadi tampilkan petunjuk manual.
export function TombolPasang() {
  const [prompt, setPrompt] = useState<PromptPasang | null>(null);
  const [terpasang, setTerpasang] = useState(true); // sembunyi sampai dicek di browser
  const [petunjuk, setPetunjuk] = useState<string | null>(null);

  useEffect(() => {
    // navigator.standalone: cara iPhone memberi tahu aplikasi dibuka dari layar utama.
    const standalone = matchMedia("(display-mode: standalone)").matches || (navigator as { standalone?: boolean }).standalone === true;
    const tangkap = (e: Event) => {
      e.preventDefault();
      setPrompt(e as PromptPasang);
    };
    const selesai = () => setTerpasang(true);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- status pasang hanya bisa dibaca di browser
    setTerpasang(standalone);
    addEventListener("beforeinstallprompt", tangkap);
    addEventListener("appinstalled", selesai);
    return () => {
      removeEventListener("beforeinstallprompt", tangkap);
      removeEventListener("appinstalled", selesai);
    };
  }, []);

  if (terpasang) return null;

  async function pasang() {
    if (prompt) {
      await prompt.prompt();
      if ((await prompt.userChoice).outcome === "accepted") setTerpasang(true);
      setPrompt(null);
      return;
    }
    setPetunjuk(
      /iphone|ipad|ipod/i.test(navigator.userAgent)
        ? "Di Safari, ketuk tombol Bagikan (kotak dengan panah ke atas), lalu pilih \"Tambah ke Layar Utama\"."
        : "Buka menu browser (titik tiga di pojok kanan atas), lalu pilih \"Instal aplikasi\" atau \"Tambahkan ke layar utama\".",
    );
  }

  return (
    <div className="flex flex-col gap-2">
      <button type="button" onClick={pasang} className={`${cls.tombolSekunder} w-full border-[1.5px] border-brand text-brand`}>
        <Download size={20} strokeWidth={2.25} aria-hidden />
        Download aplikasi
      </button>
      {petunjuk && (
        <p role="status" className="rounded-panel border border-line bg-panel px-3.5 py-2.5 text-[14px]">
          {petunjuk}
        </p>
      )}
    </div>
  );
}
