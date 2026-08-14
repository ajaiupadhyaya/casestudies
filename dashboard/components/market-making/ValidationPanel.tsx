"use client";

import type { BatchResult } from "@/lib/market-making/sim/types";

export function ValidationPanel({ result }: { result: BatchResult | null }) {
  if (!result) {
    return (
      <div className="rounded-lg border border-dashed border-ink/12 bg-parchment/20 px-6 py-8 text-center text-sm text-stone">
        Run Monte Carlo first — validation compares full P&L distributions, not single-path luck.
      </div>
    );
  }

  const meanGap = result.as.mean - result.naive.mean;
  const tailGap = result.as.q05 - result.naive.q05;
  const cvarGap = result.as.cvar05 - result.naive.cvar05;
  const tailWins = tailGap > 0;

  return (
    <div className="space-y-6">
      <blockquote className="border-l-2 border-copper pl-5 text-base leading-relaxed text-ink/90">
        {result.validationNarrative}
      </blockquote>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-lg border border-ink/[0.08] bg-paper-elevated p-5">
          <p className="font-mono text-[10px] uppercase tracking-widest text-stone">Mean gap</p>
          <p className="mt-2 font-display text-3xl tabular-nums text-ink">
            {meanGap >= 0 ? "+" : ""}
            {meanGap.toFixed(4)}
          </p>
          <p className="mt-2 text-xs text-stone">Means can look similar — expected.</p>
        </div>
        <div
          className={`rounded-lg border p-5 ${
            tailWins
              ? "border-copper/30 bg-copper/[0.06]"
              : "border-ink/[0.08] bg-paper-elevated"
          }`}
        >
          <p className="font-mono text-[10px] uppercase tracking-widest text-copper">
            5th %ile gap
          </p>
          <p className="mt-2 font-display text-3xl tabular-nums text-copper">
            {tailGap >= 0 ? "+" : ""}
            {tailGap.toFixed(4)}
          </p>
          <p className="mt-2 text-xs text-stone">AS should improve left-tail P&L.</p>
        </div>
        <div className="rounded-lg border border-ink/[0.08] bg-paper-elevated p-5">
          <p className="font-mono text-[10px] uppercase tracking-widest text-stone">CVaR₅% gap</p>
          <p className="mt-2 font-display text-3xl tabular-nums text-ink">
            {cvarGap >= 0 ? "+" : ""}
            {cvarGap.toFixed(4)}
          </p>
          <p className="mt-2 text-xs text-stone">Expected shortfall in the worst 5%.</p>
        </div>
      </div>
    </div>
  );
}
