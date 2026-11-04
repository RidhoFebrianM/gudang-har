import { BottomNav } from "@/components/bottom-nav";
import { getPengguna } from "@/lib/pengguna";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  await getPengguna();
  return (
    <div className="mx-auto flex min-h-dvh max-w-[480px] flex-col">
      {children}
      <BottomNav />
    </div>
  );
}
