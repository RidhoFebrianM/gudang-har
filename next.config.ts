import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Supaya bisa dicoba dari HP di jaringan Wi-Fi yang sama saat `next dev`.
  allowedDevOrigins: ["192.168.1.4"],
  // Sembunyikan tombol "N" Next.js di pojok layar saat `next dev`.
  devIndicators: false,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
