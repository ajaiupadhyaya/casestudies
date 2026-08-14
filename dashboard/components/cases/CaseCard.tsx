import Link from "next/link";
import type { CaseStudy } from "@/types/case-study";
import { PillarBadge } from "@/components/ui/PillarBadge";
import { StatusBadge } from "@/components/ui/StatusBadge";

export function CaseCard({ study }: { study: CaseStudy }) {
  const isComplete = study.status === "complete";

  return (
    <Link
      href={`/cases/${study.slug}`}
      className={`group flex flex-col rounded-xl border p-5 transition-all duration-200 ${
        isComplete
          ? "border-ink/[0.08] bg-paper-elevated hover:border-copper/25 hover:shadow-[var(--shadow-card)]"
          : "border-ink/[0.08] bg-paper-elevated/60 hover:border-ink/15 hover:shadow-[var(--shadow-soft)]"
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <span className="font-mono text-xs text-copper">
          Brief {String(study.number).padStart(2, "0")}
        </span>
        <StatusBadge status={study.status} />
      </div>
      <h2 className="mt-3 font-display text-xl leading-snug text-ink transition-colors group-hover:text-copper">
        {study.title}
      </h2>
      <p className="mt-2 flex-1 text-sm leading-relaxed text-stone line-clamp-3">
        {study.objective}
      </p>
      <div className="mt-5 flex items-center justify-between border-t border-ink/[0.06] pt-4">
        <PillarBadge pillar={study.pillar} />
        <span className="text-xs font-medium text-copper opacity-0 transition-opacity group-hover:opacity-100">
          View →
        </span>
      </div>
    </Link>
  );
}
