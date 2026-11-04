import { cls } from "@/lib/ui";

// Label di atas (14/600), penanda "(opsional)" 400 muted (PRD 9.1 Input teks).
export function Field({
  id,
  label,
  opsional,
  hint,
  children,
}: {
  id: string;
  label: string;
  opsional?: boolean;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className={cls.label}>
        {label} {opsional && <span className="font-normal text-muted">(opsional)</span>}
      </label>
      {children}
      {hint && <p className="text-[13px] text-muted">{hint}</p>}
    </div>
  );
}
