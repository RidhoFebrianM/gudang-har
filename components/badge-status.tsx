import type { StatusStok } from "@/lib/types";

export function BadgeStatus({ status }: { status: StatusStok }) {
  if (status === "habis") {
    return <span className="inline-flex h-6 items-center rounded-badge bg-habis px-2 text-[12px] font-bold text-white">Habis</span>;
  }
  return (
    <span className="inline-flex h-6 items-center gap-1.5 text-[12px] font-semibold text-aman-text">
      <span aria-hidden className="size-2 rounded-full bg-aman-dot" />
      Aman
    </span>
  );
}
