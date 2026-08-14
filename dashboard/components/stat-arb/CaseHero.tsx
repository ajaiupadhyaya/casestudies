"use client";

import Link from "next/link";
import type { PipelineResult } from "@/lib/stat-arb/types";
import { PillarBadge } from "@/components/ui/PillarBadge";
import { StatusBadge } from "@/components/ui/StatusBadge";

export function CaseHero({ result }: { result: PipelineResult | null }) {
  const is = result?.backtest.inSample.metrics;
  const oos = result?.backtest.outOfSample.metrics;
  const sel = result?.selected;

  return (
    <header className="relative overflow-hidden rounded-2xl border border-ink/[0.08] bg-paper-elevated shadow-[var(--shadow-card)]">
      <div className="mm-hero-grid absolute inset-0 opacity-60" aria-hidden />
      <div className="relative px-6 py-8 sm:px-10 sm:py-10">
        <Link
          href="/"
          className="inline-flex items-center gap-1 text-sm text-stone transition-colors hover:text-copper"
        >
          <span aria-hidden>←</span> Portfolio
        </Link>

        <div className="mt-5 flex flex-wrap items-center gap-3">
          <span className="rounded-full border border-copper/25 bg-copper/10 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.2em] text-copper">
            Brief 02
          </span>
          <StatusBadge status={result ? "complete" : "in_progress"} />
          <PillarBadge pillar="research" />
        </div>

        <h1 className="mt-4 max-w-3xl font-display text-3xl font-normal leading-[1.15] tracking-tight text-ink sm:text-4xl">
          Statistical Arbitrage Research Pipeline
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-stone">
          Screen pairs, test cointegration, fit an OU spread model, and backtest with an honest
          in-sample / out-of-sample split — most candidates die in screening; OOS is the only result
          that counts.
        </p>

        <div className="mt-8 flex flex-wrap gap-3">
          <a href="#pipeline" className="btn-primary">
            Run pipeline
          </a>
          <a href="#validation" className="btn-secondary">
            Validation
          </a>
        </div>

        <dl className="mt-10 grid gap-4 border-t border-ink/[0.06] pt-8 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <dt className="font-mono text-[10px] uppercase tracking-widest text-stone">
              Selected pair
            </dt>
            <dd className="mt-1 font-mono text-lg text-ink">
              {sel ? `${sel.tickerA} / ${sel.tickerB}` : "Run pipeline"}
            </dd>
          </div>
          <div>
            <dt className="font-mono text-[10px] uppercase tracking-widest text-stone">
              EG p-value
            </dt>
            <dd className="mt-1 font-mono text-lg text-copper">
              {sel ? sel.egPvalue.toFixed(4) : "—"}
            </dd>
          </div>
          <div>
            <dt className="font-mono text-[10px] uppercase tracking-widest text-stone">
              IS Sharpe
            </dt>
            <dd className="mt-1 font-mono text-lg text-stone">
              {is ? is.sharpe.toFixed(2) : "—"}
            </dd>
          </div>
          <div>
            <dt className="font-mono text-[10px] uppercase tracking-widest text-copper">
              OOS Sharpe
            </dt>
            <dd className="mt-1 font-mono text-lg text-copper">
              {oos ? oos.sharpe.toFixed(2) : "—"}
            </dd>
          </div>
        </dl>
      </div>
    </header>
  );
}
