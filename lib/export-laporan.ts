// Export laporan ke Excel dan PDF (PRD 4.3): kop logo, unit, periode; isi sama dengan tampilan layar.
// Library dimuat saat tombol diketuk supaya halaman tetap ringan.
import { NAMA_UNIT } from "@/lib/config";
import { angka, tanggal } from "@/lib/format";
import type { BarisLaporan } from "@/lib/types";

export type DataLaporan = {
  periode: string; // "1–13 Oktober 2026"
  jenis: string; // "Semua" | "Masuk" | "Keluar"
  jumlahMasuk: number;
  jumlahKeluar: number;
  baris: BarisLaporan[];
};

const JUDUL = "LAPORAN BARANG MASUK DAN KELUAR";
const KOLOM = ["No", "Tanggal", "Nama barang", "Jenis", "Jumlah", "Satuan", "Petugas", "Keterangan"];
const LOGO_RASIO = 111 / 540; // tinggi/lebar public/logo-pln-ip.png

const keterangan = (d: DataLaporan) => [
  `PLN Indonesia Power · ${NAMA_UNIT}`,
  `Periode: ${d.periode}`,
  `Jenis: ${d.jenis} · Barang masuk: ${d.jumlahMasuk} transaksi · Barang keluar: ${d.jumlahKeluar} transaksi`,
];

const isi = (d: DataLaporan, fmtJumlah: (n: number) => string | number) =>
  d.baris.map((t, i) => [
    i + 1,
    tanggal(t.tanggal),
    t.barang?.nama ?? "",
    t.jenis === "masuk" ? "Masuk" : "Keluar",
    fmtJumlah(t.jumlah),
    t.barang?.satuan ?? "",
    t.pengguna?.nama ?? "",
    t.keterangan ?? "",
  ]);

// logo: data URL PNG
export async function buatExcel(d: DataLaporan, logo: string): Promise<ArrayBuffer> {
  const { default: ExcelJS } = await import("exceljs");
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet("Laporan");

  ws.addImage(wb.addImage({ base64: logo, extension: "png" }), { tl: { col: 0, row: 0 }, ext: { width: 200, height: 200 * LOGO_RASIO } });
  ws.getRow(1).height = 22;
  ws.getRow(2).height = 22;
  ws.getCell("A3").value = JUDUL;
  ws.getCell("A3").font = { bold: true, size: 14 };
  keterangan(d).forEach((t, i) => (ws.getCell(`A${4 + i}`).value = t));

  const kepala = ws.getRow(8);
  kepala.values = KOLOM;
  kepala.font = { bold: true, color: { argb: "FFFFFFFF" } };
  kepala.eachCell((c) => (c.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF14191D" } }));

  // Jumlah tetap angka supaya bisa dijumlah di Excel.
  ws.addRows(isi(d, (n) => n));
  for (let r = 8; r <= ws.rowCount; r++) {
    ws.getRow(r).eachCell({ includeEmpty: true }, (c) => (c.border = { top: { style: "thin" }, left: { style: "thin" }, bottom: { style: "thin" }, right: { style: "thin" } }));
  }
  [5, 12, 36, 9, 10, 9, 24, 36].forEach((w, i) => (ws.getColumn(i + 1).width = w));

  return wb.xlsx.writeBuffer();
}

export async function buatPdf(d: DataLaporan, logo: string): Promise<ArrayBuffer> {
  const [{ jsPDF }, { autoTable }] = await Promise.all([import("jspdf"), import("jspdf-autotable")]);
  const doc = new jsPDF({ orientation: "landscape", unit: "mm", format: "a4" });

  doc.addImage(logo, "PNG", 14, 10, 50, 50 * LOGO_RASIO);
  doc.setFont("helvetica", "bold").setFontSize(14).text(JUDUL, 14, 30);
  // shortcut: font bawaan jsPDF hanya Latin-1, "–" jadi rusak; embed font TTF kalau keterangan berisi simbol lain.
  doc.setFont("helvetica", "normal").setFontSize(10).text(keterangan(d).map((t) => t.replace(/–/g, "-")), 14, 36);

  autoTable(doc, {
    startY: 52,
    head: [KOLOM],
    body: isi(d, angka),
    styles: { fontSize: 9, cellPadding: 1.8, lineColor: [205, 210, 214], lineWidth: 0.2 },
    headStyles: { fillColor: [20, 25, 29], textColor: 255, fontStyle: "bold" },
    columnStyles: { 0: { halign: "right", cellWidth: 10 }, 4: { halign: "right" } },
    didDrawPage: () => {
      const h = doc.internal.pageSize.getHeight();
      doc.setFontSize(8).text(`Halaman ${doc.getCurrentPageInfo().pageNumber}`, doc.internal.pageSize.getWidth() - 14, h - 8, { align: "right" });
    },
  });

  return doc.output("arraybuffer");
}
