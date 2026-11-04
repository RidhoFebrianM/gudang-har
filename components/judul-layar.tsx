export function JudulLayar({ children, kanan }: { children: React.ReactNode; kanan?: React.ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-3">
      <h1 className="text-[22px] font-bold tracking-[-0.01em]">{children}</h1>
      {kanan && <span className="text-[13.5px] text-muted">{kanan}</span>}
    </div>
  );
}
