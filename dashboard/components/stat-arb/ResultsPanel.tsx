"use client";

import type { PipelineResult } from "@/lib/stat-arb/types";
import { LineChart } from "@/components/market-making/charts/LineChart";
import { findSplitIndex, toIndexedSeries } from "./chart-utils";

function MetricsStrip({ label, m }: { label: string; m: PipelineResult["backtest"]["inSample"]["metrics"] }) {
  return (
    <div className="rounded-lg border border-ink/[0.08] bg-parchment/40 p-4">
      <p className="font-mono text-[10px] uppercase tracking-widest text-stone">{label}</p>
      <dl className="mt-3 grid grid-cols-2 gap-3 text-sm">
        <div>
          <dt className="text-stone">Sharpe</dt>
          <dd className="font-mono text-lg text-ink">{m.sharpe.toFixed(2)}</dd>
        </div>
        <div>
          <dt className="text-stone">Max DD</dt>
          <dd className="font-mono text-lg text-ink">{m.maxDrawdown.toFixed(4)}</dd>
        </div>
        <div>
          <dt className="text-stone">Hit rate</dt>
          <dd className="font-mono text-ink">{(m.hitRate * 100).toFixed(1)}%</dd>
        </div>
        <div>
          <dt className="text-stone">Turnover</dt>
          <dd className="font-mono text-ink">{m.turnover.toFixed(2)}</dd>
        </div>
      </dl>
    </div>
  );
}

export function ResultsPanel({ result }: { result: PipelineResult | null }) {
  if (!result) {
    return (
      <div className="rounded-lg border border-dashed border-ink/15 px-6 py-10 text-center text-sm text-stone">
        Run the research pipeline to see spread, equity curves, and IS/OOS metrics.
      </div>
    );
  }

  const dates = result.series.dates;
  const splitIdx = findSplitIndex(dates, result.split.date);
  const z = toIndexedSeries(result.series.zscore);
  const n = z.length;
  const entryU = result.series.zEntryUpper.map((y, i) => ({ x: i, y }));
  const entryL = result.series.zEntryLower.map((y, i) => ({ x: i, y }));

  const eqIs = toIndexedSeries(result.backtest.inSample.equity);
  const eqOos = toIndexedSeries(result.backtest.outOfSample.equity).map((d) => ({
    x: splitIdx + d.x,
    y: d.y,
  }));

  return (
    <div className="space-y-8">
      <LineChart
        title="Spread z-score & model bands"
        subtitle={`Entry ±${result.params.kEntry}σ · exit ±${result.params.kExit}σ · split ${result.split.date}`}
        series={[
          { key: "Z", data: z, color: "#9a3412" },
          { key: "Entry+", data: entryU, color: "#78716c", dashed: true },
          { key: "Entry−", data: entryL, color: "#78716c", dashed: true },
        ]}
        height={280}
      />

      <LineChart
        title="Cumulative P&L — in-sample vs out-of-sample"
        subtitle="OOS curve rebased to zero at split"
        series={[
          { key: "In-sample", data: eqIs, color: "#78716c" },
          { key: "Out-of-sample", data: eqOos, color: "#9a3412" },
        ]}
        height={280}
      />

      <div className="grid gap-4 md:grid-cols-3">
        <MetricsStrip label="In-sample" m={result.backtest.inSample.metrics} />
        <MetricsStrip label="Out-of-sample" m={result.backtest.outOfSample.metrics} />
        <MetricsStrip label="Walk-forward OOS" m={result.backtest.walkForward.metrics} />
      </div>

      <p className="text-xs text-stone">
        Split index {splitIdx} of {n} trading days · half-life {result.selected.halfLife}d · hedge β{" "}
        {result.selected.hedgeRatio}
      </p>
    </div>
  );
}
