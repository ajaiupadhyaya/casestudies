import type { CasePillar } from "@/types/case-study";
import { PILLAR_LABELS } from "@/lib/cases";

const styles: Record<CasePillar, string> = {
  microstructure: "text-copper border-copper/40",
  research: "text-slate-light border-slate-light/40",
  risk: "text-sage border-sage/40",
  derivatives: "text-amber border-amber/40",
};

export function PillarBadge({ pillar }: { pillar: CasePillar }) {
  return (
    <span
      className={`inline-flex font-mono text-[10px] uppercase tracking-widest border-b pb-0.5 ${styles[pillar]}`}
    >
      {PILLAR_LABELS[pillar]}
    </span>
  );
}
