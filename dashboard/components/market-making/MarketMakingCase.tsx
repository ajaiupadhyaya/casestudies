"use client";

import { useState } from "react";
import {
  DEFAULT_BATCH_N,
  DEFAULT_PARAMS,
} from "@/lib/market-making/sim/types";
import { useBatch } from "@/lib/market-making/use-batch";
import { SectionCard } from "@/components/ui/SectionCard";
import { CaseHero } from "./CaseHero";
import { SectionNav } from "./SectionNav";
import { ParameterControls } from "./ParameterControls";
import { LiveSimulator } from "./LiveSimulator";
import { HeatmapChart } from "./charts/HeatmapChart";
import { BatchResultsPanel } from "./BatchResultsPanel";
import { ValidationPanel } from "./ValidationPanel";
import { DynamicWriteup } from "./DynamicWriteup";

export function MarketMakingCase() {
  const [params, setParams] = useState(DEFAULT_PARAMS);
  const [nSessions, setNSessions] = useState(DEFAULT_BATCH_N);
  const { result, loading, error, run } = useBatch();

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-10">
      <CaseHero params={params} batch={result} />

      <div className="mt-10 grid gap-10 xl:grid-cols-[1fr_160px]">
        <div className="min-w-0 space-y-10">
          <SectionCard
            id="overview"
            title="Overview"
            description="Inventory risk, optimal quoting, and an honest benchmark."
          >
            <p className="text-base leading-relaxed text-ink-muted">
              An electronic market maker earns the bid–ask spread, but every fill shifts
              inventory. The Avellaneda–Stoikov model skews the{" "}
              <strong className="font-medium text-ink">reservation price</strong> away from
              mid when |q| grows, and tightens the optimal half-spread as the session end
              approaches — while a naive MM quotes a fixed symmetric spread, blind to inventory.
            </p>
          </SectionCard>

          <SectionCard
            id="methodology"
            title="Methodology"
            description="Closed-form quotes · Poisson fills · common random numbers."
          >
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="formula-block">r = S − q γ σ² τ</div>
              <div className="formula-block">
                δ* = (γσ²τ)/2 + (1/γ) ln(1 + γ/κ)
              </div>
            </div>
            <ul className="mt-5 space-y-2 text-sm text-ink-muted">
              <li className="flex gap-2">
                <span className="text-copper">→</span>
                Mid: GBM with zero drift · fill probability 1 − exp(−λδ·dt)
              </li>
              <li className="flex gap-2">
                <span className="text-copper">→</span>
                Naive: bid/ask at S ± δ_naive · no skew
              </li>
              <li className="flex gap-2">
                <span className="text-copper">→</span>
                Batch: shared price shocks per session · independent fill streams
              </li>
            </ul>
            <div className="mt-8 grid gap-5 md:grid-cols-2">
              <HeatmapChart params={params} mode="spread" />
              <HeatmapChart params={params} mode="skew" />
            </div>
          </SectionCard>

          <SectionCard id="parameters" title="Parameters" description="Adjust model inputs — live session resets automatically.">
            <ParameterControls
              params={params}
              nSessions={nSessions}
              onChange={setParams}
              onSessionsChange={setNSessions}
            />
          </SectionCard>

          <SectionCard
            id="models"
            title="Live session"
            description="Watch quotes skew as inventory builds."
            variant="highlight"
          >
            <LiveSimulator params={params} />
          </SectionCard>

          <SectionCard
            id="models-batch"
            title="Monte Carlo"
            description="Terminal P&L across thousands of sessions."
            action={
              <button
                type="button"
                disabled={loading}
                onClick={() => run(params, nSessions)}
                className="btn-primary"
              >
                {loading ? "Running…" : "Run Monte Carlo"}
              </button>
            }
          >
            {error ? (
              <p className="mb-4 rounded-md border border-red-200 bg-red-50 px-4 py-2 text-sm text-red-800">
                {error}
              </p>
            ) : null}
            <BatchResultsPanel result={result} loading={loading} />
          </SectionCard>

          <SectionCard
            id="validation"
            title="Validation"
            description="Evidence over assertion — the distribution is the deliverable."
            variant="highlight"
          >
            <ValidationPanel result={result} />
          </SectionCard>

          <SectionCard id="writeup" title="Write-up" description="Auto-generated from your run · editable locally.">
            <DynamicWriteup params={params} batch={result} section="questions" />
          </SectionCard>

          <SectionCard
            id="limitations"
            title="Honest limitations"
            description="What this simulation omits vs a production desk."
          >
            <DynamicWriteup params={params} batch={result} section="limitations" />
          </SectionCard>
        </div>

        <aside className="hidden xl:block">
          <SectionNav />
        </aside>
      </div>
    </div>
  );
}
