// Area aksi menempel di atas bottom navigation (PRD 9.1).
export function AreaTombolBawah({ children }: { children: React.ReactNode }) {
  return (
    <>
      <div aria-hidden className="h-[72px] shrink-0" />
      <div className="fixed right-0 bottom-[calc(68px+env(safe-area-inset-bottom))] left-0 z-10 mx-auto max-w-[480px] border-t border-line bg-panel px-4 py-3">
        {children}
      </div>
    </>
  );
}
