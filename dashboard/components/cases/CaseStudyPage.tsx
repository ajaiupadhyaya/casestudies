import type { CaseStudy } from "@/types/case-study";
import { CaseStudyNav } from "@/components/cases/CaseStudyNav";
import { PillarBadge } from "@/components/ui/PillarBadge";
import { PlaceholderPanel } from "@/components/ui/PlaceholderPanel";
import { SectionCard } from "@/components/ui/SectionCard";
import { StatusBadge } from "@/components/ui/StatusBadge";

export function CaseStudyPage({ study }: { study: CaseStudy }) {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-10">
      <div className="grid gap-10 xl:grid-cols-[1fr_180px]">
        <div className="min-w-0 space-y-8">
          <header className="border-b border-ink/10 pb-8">
            <div className="flex flex-wrap items-center gap-3">
              <span className="font-mono text-sm text-copper">
                Brief {String(study.number).padStart(2, "0")}
              </span>
              <StatusBadge status={study.status} />
            </div>
            <h1 className="mt-3 font-display text-3xl font-medium tracking-tight text-ink sm:text-4xl">
              {study.title}
            </h1>
            <div className="mt-4">
              <PillarBadge pillar={study.pillar} />
            </div>
          </header>

          <SectionCard
            id="overview"
            title="Overview"
            description="Context and objective from the brief."
          >
            <div className="space-y-5 text-sm leading-relaxed">
              <div>
                <h3 className="font-mono text-[10px] uppercase tracking-widest text-copper">
                  Context
                </h3>
                <p className="mt-2 text-ink/90">{study.context}</p>
              </div>
              <div>
                <h3 className="font-mono text-[10px] uppercase tracking-widest text-copper">
                  Objective
                </h3>
                <p className="mt-2 text-ink/90">{study.objective}</p>
              </div>
              <div>
                <h3 className="font-mono text-[10px] uppercase tracking-widest text-copper">
                  What you should see
                </h3>
                <ul className="mt-2 list-inside list-disc space-y-1 text-stone">
                  {study.deliverables.map((d) => (
                    <li key={d}>{d}</li>
                  ))}
                </ul>
              </div>
            </div>
          </SectionCard>

          <SectionCard
            id="methodology"
            title="Methodology"
            description="In-scope methods and assumptions — make reasoning legible."
          >
            <ul className="space-y-2">
              {study.inScope.map((item) => (
                <li
                  key={item}
                  className="flex gap-3 text-sm text-ink/90 before:shrink-0 before:font-mono before:text-copper before:content-['→']"
                >
                  {item}
                </li>
              ))}
            </ul>
            <div className="mt-6 rounded border border-ink/10 bg-ink/[0.03] p-4">
              <p className="font-mono text-[10px] uppercase tracking-widest text-stone">
                Code & modules
              </p>
              <PlaceholderPanel
                label="Repository layout"
                hint={`Add implementation under dashboard/models/${study.slug}/ or a shared lib — notebooks, tests, and seeds live alongside.`}
                height="sm"
              />
            </div>
          </SectionCard>

          <SectionCard
            id="parameters"
            title="Interactive parameters"
            description="Controls the brief expects users to tune."
          >
            <div className="grid gap-3 sm:grid-cols-2">
              {study.interactiveParams.map((param) => (
                <label
                  key={param}
                  className="flex flex-col gap-2 rounded border border-ink/10 bg-parchment/80 p-3"
                >
                  <span className="text-sm font-medium text-ink">{param}</span>
                  <input
                    type="range"
                    disabled
                    className="w-full opacity-40 cursor-not-allowed"
                    aria-label={`${param} (placeholder)`}
                  />
                  <span className="font-mono text-[10px] text-stone">
                    Placeholder — connect to model state
                  </span>
                </label>
              ))}
            </div>
          </SectionCard>

          <SectionCard
            id="models"
            title="Models & outputs"
            description="Primary charts, tables, and simulation output."
          >
            <div className="grid gap-4 lg:grid-cols-2">
              <PlaceholderPanel label="Primary visualization" height="lg" />
              <PlaceholderPanel label="Secondary / comparison" height="lg" />
            </div>
            <div className="mt-4">
              <PlaceholderPanel
                label="Results table"
                hint="Summary statistics, distributional metrics, or decomposition tables."
                height="sm"
              />
            </div>
          </SectionCard>

          <SectionCard
            id="validation"
            title="Validation"
            description="Evidence against benchmarks — not assertions."
          >
            <p className="mb-4 text-sm leading-relaxed text-ink/90">
              {study.validationStandard}
            </p>
            <PlaceholderPanel
              label="Validation charts & metrics"
              hint="Benchmark comparisons, limit checks, or method disagreement (e.g. three VaR estimates)."
              height="md"
            />
          </SectionCard>

          <SectionCard
            id="writeup"
            title="Write-up"
            description="Required questions from the brief."
          >
            <ol className="space-y-4">
              {study.writeupQuestions.map((q, i) => (
                <li key={q} className="rounded border border-ink/10 p-4">
                  <p className="font-mono text-[10px] text-copper">
                    Q{i + 1}
                  </p>
                  <p className="mt-1 text-sm font-medium text-ink">{q}</p>
                  <textarea
                    readOnly
                    placeholder="Your answer — markdown or prose."
                    className="mt-3 w-full resize-none rounded border border-dashed border-ink/15 bg-transparent px-3 py-2 text-sm text-stone placeholder:text-stone/60 min-h-[80px]"
                    rows={3}
                  />
                </li>
              ))}
            </ol>
          </SectionCard>

          <SectionCard
            id="limitations"
            title="Honest limitations"
            description="Deliverable: name the gap between simulation and production."
          >
            <ul className="mb-4 space-y-2 text-sm text-stone">
              {study.limitationsPrompts.map((p) => (
                <li key={p} className="flex gap-2 before:content-['·']">
                  {p}
                </li>
              ))}
            </ul>
            <textarea
              readOnly
              placeholder="Expand: what each omission would change on a real desk."
              className="w-full resize-none rounded border border-ink/15 bg-ink/[0.02] px-4 py-3 text-sm text-ink/80 placeholder:text-stone min-h-[120px]"
              rows={5}
            />
          </SectionCard>
        </div>

        <aside className="hidden xl:block">
          <CaseStudyNav sections={study.sections} />
        </aside>
      </div>
    </div>
  );
}
