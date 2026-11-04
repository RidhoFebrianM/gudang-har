// Area isi halaman: padding 16 px, ruang di bawah untuk bottom navigation.
export function Konten({ children }: { children: React.ReactNode }) {
  return <main className="flex flex-1 flex-col gap-4 px-4 pt-4 pb-[calc(68px+16px+env(safe-area-inset-bottom))]">{children}</main>;
}
