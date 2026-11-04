export function PesanError({ children, aksi }: { children: React.ReactNode; aksi?: React.ReactNode }) {
  return (
    <div role="alert" className="flex items-center gap-3 rounded-panel border border-error-border bg-error-bg px-3 py-2.5 text-[13.5px] font-medium text-error-text">
      <p className="flex-1">{children}</p>
      {aksi}
    </div>
  );
}
