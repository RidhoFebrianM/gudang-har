// Placeholder baris abu-abu saat memuat (PRD 9.8), tanpa spinner besar.
export default function Loading() {
  return (
    <div aria-busy="true" aria-label="Memuat" className="flex flex-col gap-4">
      <div className="h-7 w-40 rounded-badge bg-line-soft" />
      <div className="rounded-panel border border-line bg-panel">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="flex h-16 items-center gap-3 border-b border-line-soft px-3.5 last:border-b-0">
            <div className="flex flex-1 flex-col gap-2">
              <div className="h-4 w-3/5 rounded-badge bg-line-soft" />
              <div className="h-3 w-2/5 rounded-badge bg-line-soft" />
            </div>
            <div className="h-5 w-12 rounded-badge bg-line-soft" />
          </div>
        ))}
      </div>
    </div>
  );
}
