"use client";

import { useEffect, useState } from "react";
import { DEFAULT_PARAMS } from "@/lib/stat-arb/types";
import { useStatArbRun } from "@/lib/stat-arb/use-stat-arb";
import { SectionCard } from "@/components/ui/SectionCard";
import { CaseHero } from "./CaseHero";
import { ParameterControls } from "./ParameterControls";
import { ScreeningFunnel } from "./ScreeningFunnel";
import { ResultsPanel } from "./ResultsPanel";
import { ValidationPanel } from "./ValidationPanel";
import { DynamicWriteup } from "./DynamicWriteup";

const NAV = [
  { id: "overview", label: "Overview" },
  { id: "methodology", label: "Methodology" },
  { id: "parameters", label: "Parameters" },
  { id: "pipeline", label: "Pipeline" },
  { id: "validation", label: "Validation" },
  { id: "writeup", label: "Write-up" },
  { id: "limitations", label: "Limits" },
];

export function StatArbCase() {
  const [params, setParams] = useState(DEFAULT_PARAMS);
  const { result, loading, error, run } = useStatArbRun();

  useEffect(() => {
    run(params).catch(() => {
      /* error surfaced in UI */
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- initial load only
  }, []);

  const candidates =
    result?.screening.candidates.map((c) => ({
      tickerA: c.tickerA,
      tickerB: c.tickerB,
    })) ?? [];

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-10">
      <CaseHero result={result} />

      <div className="mt-10 grid gap-10 xl:grid-cols-[1fr_140px]">
        <div className="min-w-0 space-y-10">
          <SectionCard id="overview" title="Overview" description="Kill bad pairs early; trust OOS.">
            <p className="text-base leading-relaxed text-ink-muted">
              This brief implements a full research path: screen a mixed ETF + single-name universe,
              rank pairs by Engle–Granger cointegration, fit an Ornstein–Uhlenbeck model on the spread,
              derive entry/exit bands from estimated σ, and backtest with transaction costs under a strict
              in-sample / out-of-sample split plus walk-forward segments.
            </p>
          </SectionCard>

          <SectionCard
            id="methodology"
            title="Methodology"
            description="Engle–Granger · OU z-score · hysteresis · walk-forward."
          >
            <ol className="space-y-2 text-sm text-ink-muted">
              <li>
                <span className="text-copper">1.</span> Pre-filter pairs by return correlation over
                lookback.
              </li>
              <li>
                <span className="text-copper">2.</span> Estimate hedge ratio on log prices; EG
                cointegration p-value ranks candidates.
              </li>
              <li>
                <span className="text-copper">3.</span> Fit OU on in-sample spread → μ, σ, half-life;
                trade z-score with ±k_entry / ±k_exit hysteresis.
              </li>
              <li>
                <span className="text-copper">4.</span> Apply cost (bps) on position changes; report IS
                vs OOS vs rolling walk-forward OOS.
              </li>
            </ol>
          </SectionCard>

          <SectionCard id="parameters" title="Parameters" description="Tune thresholds and split.">
            <ParameterControls
              params={params}
              onChange={setParams}
              candidates={candidates}
            />
          </SectionCard>

          <SectionCard
            id="pipeline"
            title="Research pipeline"
            description="Screen → select → spread → backtest."
            variant="highlight"
            action={
              <button
                type="button"
                disabled={loading}
                onClick={() => run(params)}
                className="btn-primary"
              >
                {loading ? "Running…" : "Run pipeline"}
              </button>
            }
          >
            {error ? (
              <p className="mb-4 rounded-md border border-red-200 bg-red-50 px-4 py-2 text-sm text-red-800">
                {error}
                <span className="mt-1 block text-xs">
                  Ensure Python env: npm run setup:python && npm run data:stat-arb
                </span>
              </p>
            ) : null}
            <ScreeningFunnel result={result} />
            <div className="mt-8">
              <ResultsPanel result={result} />
            </div>
          </SectionCard>

          <SectionCard
            id="validation"
            title="Validation"
            description="Out-of-sample is the deliverable."
            variant="highlight"
          >
            <ValidationPanel result={result} />
          </SectionCard>

          <SectionCard id="writeup" title="Write-up" description="Brief questions with live stats.">
            <DynamicWriteup result={result} section="questions" />
          </SectionCard>

          <SectionCard
            id="limitations"
            title="Honest limitations"
            description="Survivorship, stability, costs."
          >
            <DynamicWriteup result={result} section="limitations" />
          </SectionCard>
        </div>

        <aside className="hidden xl:block">
          <nav className="sticky top-24 space-y-1">
            {NAV.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                className="block rounded px-2 py-1 font-mono text-[10px] uppercase tracking-wider text-stone hover:text-copper"
              >
                {item.label}
              </a>
            ))}
          </nav>
        </aside>
      </div>
    </div>
  );
}
