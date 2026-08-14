import type { CaseStatus } from "@/types/case-study";
import { STATUS_LABELS } from "@/lib/cases";

const styles: Record<CaseStatus, string> = {
  not_started: "bg-stone/10 text-stone border-stone/25",
  in_progress: "bg-amber/15 text-amber border-amber/30",
  complete: "bg-sage/15 text-sage border-sage/35",
};

export function StatusBadge({ status }: { status: CaseStatus }) {
  return (
    <span
      className={`inline-flex items-center rounded border px-2 py-0.5 font-mono text-[10px] font-medium uppercase tracking-widest ${styles[status]}`}
    >
      {STATUS_LABELS[status]}
    </span>
  );
}
