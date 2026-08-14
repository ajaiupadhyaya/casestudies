"use client";

import type { PipelineResult } from "@/lib/stat-arb/types";

export function ValidationPanel({ result }: { result: PipelineResult | null }) {
  if (!result) {
    return (
      <p className="rounded-lg border border-dashed border-ink/12 px-6 py-8 text-center text-sm text-stone">
        Run the pipeline first — validation compares in-sample vs out-of-sample honestly.
      </p>
    );
  }

  const is = result.backtest.inSample.metrics;
  const oos = result.backtest.outOfSample.metrics;
  const gap = oos.sharpe - is.sharpe;
  const oosWorse = gap < 0;

  return (
    <div className="space-y-6">
      <blockquote className="border-l-2 border-copper pl-5 text-base leading-relaxed text-ink/90">
        {result.validationNarrative}
      </blockquote>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-lg border border-ink/[0.08] bg-paper-elevated p-5">
          <p className="font-mono text-[10px] uppercase tracking-widest text-stone">IS Sharpe</p>
          <p className="mt-2 font-display text-3xl tabular-nums text-ink">{is.sharpe.toFixed(2)}</p>
          <p className="mt-2 text-xs text-stone">Development window — not for deployment.</p>
        </div>
        <div
          className={`rounded-lg border p-5 ${
            oosWorse
              ? "border-copper/30 bg-copper/[0.06]"
              : "border-amber-300/40 bg-amber-50/50"
          }`}
        >
          <p className="font-mono text-[10px] uppercase tracking-widest text-copper">
            OOS Sharpe
          </p>
          <p className="mt-2 font-display text-3xl tabular-nums text-copper">
            {oos.sharpe.toFixed(2)}
          </p>
          <p className="mt-2 text-xs text-stone">The only result that counts.</p>
        </div>
        <div className="rounded-lg border border-ink/[0.08] bg-paper-elevated p-5">
          <p className="font-mono text-[10px] uppercase tracking-widest text-stone">Gap (OOS−IS)</p>
          <p className="mt-2 font-display text-3xl tabular-nums text-ink">
            {gap >= 0 ? "+" : ""}
            {gap.toFixed(2)}
          </p>
          <p className="mt-2 text-xs text-stone">
            {oosWorse
              ? "Weaker OOS is expected — do not tune it away."
              : "Unusual — check trade count and overfitting."}
          </p>
        </div>
      </div>
    </div>
  );
}
