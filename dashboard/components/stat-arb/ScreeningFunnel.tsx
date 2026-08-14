"use client";

import type { PipelineResult } from "@/lib/stat-arb/types";

export function ScreeningFunnel({ result }: { result: PipelineResult | null }) {
  if (!result) {
    return (
      <p className="text-sm text-stone">
        Run the pipeline to screen {276} pair combinations (24-name mixed universe).
      </p>
    );
  }

  const { screening, selected } = result;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3 font-mono text-sm">
        <span className="rounded-md bg-ink/5 px-3 py-1.5 text-ink">
          {screening.totalPairs} pairs
        </span>
        <span className="text-stone">→</span>
        <span className="rounded-md bg-ink/5 px-3 py-1.5 text-ink">
          {screening.candidates.length} ranked
        </span>
        <span className="text-stone">→</span>
        <span className="rounded-md bg-copper/10 px-3 py-1.5 text-copper">
          {screening.passedCointegration} pass EG (5%)
        </span>
        <span className="text-stone">→</span>
        <span className="rounded-md border border-copper/30 px-3 py-1.5 text-copper">
          {selected.tickerA}/{selected.tickerB}
        </span>
      </div>

      <div className="overflow-x-auto rounded-lg border border-ink/[0.08]">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="bg-ink/[0.03] font-mono text-[10px] uppercase tracking-wider text-stone">
              <th className="px-4 py-2">Pair</th>
              <th className="px-4 py-2">Corr</th>
              <th className="px-4 py-2">EG p</th>
              <th className="px-4 py-2">β</th>
              <th className="px-4 py-2">Half-life</th>
            </tr>
          </thead>
          <tbody>
            {screening.candidates.slice(0, 8).map((c) => {
              const selectedRow =
                c.tickerA === selected.tickerA && c.tickerB === selected.tickerB;
              return (
                <tr
                  key={`${c.tickerA}-${c.tickerB}`}
                  className={`border-t border-ink/[0.06] ${
                    selectedRow ? "bg-copper/[0.06]" : ""
                  }`}
                >
                  <td className="px-4 py-2 font-medium">
                    {c.tickerA}/{c.tickerB}
                  </td>
                  <td className="px-4 py-2 font-mono">{c.corr.toFixed(3)}</td>
                  <td className="px-4 py-2 font-mono text-copper">
                    {c.egPvalue.toFixed(4)}
                  </td>
                  <td className="px-4 py-2 font-mono">{c.hedgeRatio.toFixed(3)}</td>
                  <td className="px-4 py-2 font-mono">{c.halfLife.toFixed(1)}d</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
