"use client";

import Link from "next/link";
import type { BatchResult } from "@/lib/market-making/sim/types";
import { optimalHalfSpread } from "@/lib/market-making/sim/as-quotes";
import type { SimParams } from "@/lib/market-making/sim/types";
import { PillarBadge } from "@/components/ui/PillarBadge";
import { StatusBadge } from "@/components/ui/StatusBadge";

interface CaseHeroProps {
  params: SimParams;
  batch: BatchResult | null;
}

export function CaseHero({ params, batch }: CaseHeroProps) {
  const deltaNow = optimalHalfSpread(params.T, params);
  const deltaEnd = optimalHalfSpread(0.001, params);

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
            Brief 01
          </span>
          <StatusBadge status="complete" />
          <PillarBadge pillar="microstructure" />
        </div>

        <h1 className="mt-4 max-w-3xl font-display text-3xl font-normal leading-[1.15] tracking-tight text-ink sm:text-4xl lg:text-[2.75rem]">
          Market-Making Inventory &amp; Quoting Simulator
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-stone">
          Avellaneda–Stoikov optimal quoting under Poisson order flow — inventory skew,
          session-end spread dynamics, and Monte Carlo proof that tails beat the naive benchmark.
        </p>

        <div className="mt-8 flex flex-wrap gap-3">
          <a href="#models" className="btn-primary">
            Live simulator
          </a>
          <a href="#models-batch" className="btn-secondary">
            Monte Carlo
          </a>
          <a
            href="/reports/market_making.pdf"
            className="btn-secondary"
            download
            target="_blank"
            rel="noopener noreferrer"
          >
            Research PDF
          </a>
        </div>

        <dl className="mt-10 grid gap-4 border-t border-ink/[0.06] pt-8 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <dt className="font-mono text-[10px] uppercase tracking-widest text-stone">
              δ* at τ = T
            </dt>
            <dd className="mt-1 font-mono text-lg text-ink">{deltaNow.toFixed(4)}</dd>
          </div>
          <div>
            <dt className="font-mono text-[10px] uppercase tracking-widest text-stone">
              δ* at τ → 0
            </dt>
            <dd className="mt-1 font-mono text-lg text-copper">{deltaEnd.toFixed(4)}</dd>
          </div>
          {batch ? (
            <>
              <div>
                <dt className="font-mono text-[10px] uppercase tracking-widest text-stone">
                  AS Q₅ P&L
                </dt>
                <dd className="mt-1 font-mono text-lg text-copper">{batch.as.q05.toFixed(4)}</dd>
              </div>
              <div>
                <dt className="font-mono text-[10px] uppercase tracking-widest text-stone">
                  Naive Q₅ P&L
                </dt>
                <dd className="mt-1 font-mono text-lg text-stone">{batch.naive.q05.toFixed(4)}</dd>
              </div>
            </>
          ) : (
            <>
              <div>
                <dt className="font-mono text-[10px] uppercase tracking-widest text-stone">
                  Sessions
                </dt>
                <dd className="mt-1 font-mono text-lg text-ink">Run MC below</dd>
              </div>
              <div>
                <dt className="font-mono text-[10px] uppercase tracking-widest text-stone">
                  Seed
                </dt>
                <dd className="mt-1 font-mono text-lg text-ink">{params.seed}</dd>
              </div>
            </>
          )}
        </dl>
      </div>
    </header>
  );
}
