import type { MetadataRoute } from "next";

// PWA: aplikasi bisa dipasang ke layar utama HP (PRD tahap 5).
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "Gudang HAR · PLN Indonesia Power",
    short_name: "Gudang HAR",
    description: "Pencatatan barang gudang pemeliharaan",
    lang: "id",
    start_url: "/transaksi",
    scope: "/",
    display: "standalone",
    background_color: "#eef0ee",
    theme_color: "#ffffff",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
