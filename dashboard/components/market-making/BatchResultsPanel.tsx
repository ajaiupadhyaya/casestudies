"use client";

import type { BatchResult } from "@/lib/market-making/sim/types";
import { DistributionChart } from "./charts/DistributionChart";
import { ViolinChart } from "./charts/ViolinChart";
import { LineChart } from "./charts/LineChart";

interface BatchResultsPanelProps {
  result: BatchResult | null;
  loading: boolean;
  progress?: number;
}

function MetricRow({
  label,
  asVal,
  naiveVal,
  highlight,
}: {
  label: string;
  asVal: string;
  naiveVal: string;
  highlight?: boolean;
}) {
  return (
    <tr
      className={`border-t border-ink/[0.06] text-sm transition-colors ${
        highlight ? "bg-copper/[0.04]" : ""
      }`}
    >
      <td className="py-3 pr-4 font-medium text-stone">{label}</td>
      <td className="py-3 font-mono tabular-nums text-copper">{asVal}</td>
      <td className="py-3 font-mono tabular-nums text-stone">{naiveVal}</td>
    </tr>
  );
}

function BatchSkeleton() {
  return (
    <div className="space-y-4 rounded-lg border border-dashed border-copper/25 p-8 animate-shimmer">
      <p className="text-center font-mono text-sm text-copper">
        Running Monte Carlo…
      </p>
      <p className="text-center text-xs text-stone">
        Python when available · TypeScript fallback otherwise
      </p>
      <div className="mx-auto h-1.5 max-w-xs overflow-hidden rounded-full bg-ink/8">
        <div className="h-full w-1/3 animate-pulse rounded-full bg-copper/60" />
      </div>
    </div>
  );
}

export function BatchResultsPanel({ result, loading }: BatchResultsPanelProps) {
  if (loading) return <BatchSkeleton />;

  if (!result) {
    return (
      <div className="rounded-lg border border-dashed border-ink/15 bg-parchment/30 px-6 py-10 text-center">
        <p className="font-display text-lg text-ink">No batch results yet</p>
        <p className="mt-2 text-sm text-stone">
          Run Monte Carlo to compare terminal P&L distributions — focus on tails, not just the mean.
        </p>
      </div>
    );
  }

  const stabilityAs = result.rollingQ05As.map((y, i) => ({
    x: (i + 200) * (result.nSessions / result.rollingQ05As.length),
    y,
  }));
  const stabilityNaive = result.rollingQ05Naive.map((y, i) => ({
    x: (i + 200) * (result.nSessions / result.rollingQ05Naive.length),
    y,
  }));

  const invCompare = [
    {
      key: "AS",
      data: result.asMaxInv.slice(0, 200).map((y, i) => ({ x: i, y })),
      color: "#9a3412",
    },
    {
      key: "Naive",
      data: result.naiveMaxInv.slice(0, 200).map((y, i) => ({ x: i, y })),
      color: "#78716c",
      dashed: true,
    },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center gap-3 rounded-md border border-ink/8 bg-parchment/40 px-4 py-2.5 font-mono text-[11px] text-stone">
        <span className="rounded bg-copper/10 px-2 py-0.5 text-copper uppercase tracking-wider">
          {result.source}
        </span>
        <span>N = {result.nSessions.toLocaleString()}</span>
        <span>seed = {result.seed}</span>
      </div>

      <div className="grid gap-5 xl:grid-cols-2">
        <DistributionChart
          title="Terminal P&L — density"
          asSamples={result.asPnL}
          naiveSamples={result.naivePnL}
          mode="kde"
        />
        <DistributionChart
          title="Terminal P&L — ECDF"
          asSamples={result.asPnL}
          naiveSamples={result.naivePnL}
          mode="ecdf"
        />
      </div>

      <ViolinChart asSamples={result.asPnL} naiveSamples={result.naivePnL} />

      <div className="grid gap-5 xl:grid-cols-2">
        <LineChart
          title="Rolling 5th percentile"
          subtitle="Tail estimate stabilizes with N"
          series={[
            { key: "AS", data: stabilityAs, color: "#9a3412" },
            { key: "Naive", data: stabilityNaive, color: "#78716c", dashed: true },
          ]}
          xLabel="Sessions"
          yLabel="Q₀.₀₅"
        />
        <LineChart
          title="Max |inventory|"
          subtitle="First 200 sessions"
          series={invCompare}
          xLabel="Session"
          yLabel="|q| max"
        />
      </div>

      <div className="overflow-hidden rounded-lg border border-ink/[0.08] shadow-sm">
        <table className="w-full text-left">
          <thead>
            <tr className="bg-ink/[0.03] text-[10px] font-mono uppercase tracking-[0.15em] text-stone">
              <th className="px-5 py-3">Metric</th>
              <th className="px-5 py-3 text-copper">AS</th>
              <th className="px-5 py-3">Naive</th>
            </tr>
          </thead>
          <tbody>
            <MetricRow label="Mean P&L" asVal={result.as.mean.toFixed(4)} naiveVal={result.naive.mean.toFixed(4)} />
            <MetricRow label="Std dev" asVal={result.as.std.toFixed(4)} naiveVal={result.naive.std.toFixed(4)} />
            <MetricRow
              label="Sortino"
              asVal={result.as.sortino.toFixed(3)}
              naiveVal={result.naive.sortino.toFixed(3)}
              highlight
            />
            <MetricRow
              label="5th percentile"
              asVal={result.as.q05.toFixed(4)}
              naiveVal={result.naive.q05.toFixed(4)}
              highlight
            />
            <MetricRow
              label="CVaR 5%"
              asVal={result.as.cvar05.toFixed(4)}
              naiveVal={result.naive.cvar05.toFixed(4)}
              highlight
            />
            <MetricRow label="Skewness" asVal={result.as.skew.toFixed(3)} naiveVal={result.naive.skew.toFixed(3)} />
            <MetricRow
              label="Avg max |q|"
              asVal={result.as.maxInventory.toFixed(1)}
              naiveVal={result.naive.maxInventory.toFixed(1)}
            />
          </tbody>
        </table>
      </div>

      <div className="rounded-lg border border-copper/20 bg-gradient-to-r from-copper/[0.06] to-transparent p-5">
        <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-copper">
          Bootstrap · 2000 resamples
        </p>
        <p className="mt-2 text-sm leading-relaxed text-ink/90">
          Sortino difference (AS − naive):{" "}
          <span className="font-mono text-copper">{result.bootstrap.sortinoDiffMean.toFixed(4)}</span>
          {" "}[{result.bootstrap.sortinoDiffCi[0].toFixed(4)}, {result.bootstrap.sortinoDiffCi[1].toFixed(4)}]
        </p>
        <p className="mt-1 text-sm text-ink/90">
          AS wins on Sortino in{" "}
          <span className="font-mono font-medium text-copper">
            {(result.bootstrap.asSortinoWinsPct * 100).toFixed(1)}%
          </span>{" "}
          of resamples.
        </p>
      </div>
    </div>
  );
}
