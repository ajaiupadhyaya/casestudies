import type { BatchResult, BootstrapResult, DistributionStats, SimParams } from "./types";
import { mulberry32, normalRandom } from "./rng";
import { pregenerateShocks, simulateSession } from "./simulate-session";

function mean(xs: number[]): number {
  return xs.reduce((a, b) => a + b, 0) / xs.length;
}

function std(xs: number[]): number {
  const m = mean(xs);
  return Math.sqrt(mean(xs.map((x) => (x - m) ** 2)));
}

function quantile(xs: number[], q: number): number {
  const sorted = [...xs].sort((a, b) => a - b);
  const pos = (sorted.length - 1) * q;
  const lo = Math.floor(pos);
  const hi = Math.ceil(pos);
  if (lo === hi) return sorted[lo];
  return sorted[lo] + (sorted[hi] - sorted[lo]) * (pos - lo);
}

function skewness(xs: number[]): number {
  const m = mean(xs);
  const s = std(xs);
  if (s === 0) return 0;
  return mean(xs.map((x) => ((x - m) / s) ** 3));
}

function kurtosis(xs: number[]): number {
  const m = mean(xs);
  const s = std(xs);
  if (s === 0) return 0;
  return mean(xs.map((x) => ((x - m) / s) ** 4)) - 3;
}

function cvar(xs: number[], alpha: number): number {
  const q = quantile(xs, alpha);
  const tail = xs.filter((x) => x <= q);
  return tail.length ? mean(tail) : q;
}

function sortino(xs: number[]): number {
  const m = mean(xs);
  const downside = xs.filter((x) => x < 0);
  const ds = downside.length
    ? Math.sqrt(mean(downside.map((x) => x * x)))
    : 0;
  return ds > 0 ? m / ds : m > 0 ? 999 : 0;
}

export function distributionStats(
  pnls: number[],
  maxInv: number[]
): DistributionStats {
  return {
    mean: mean(pnls),
    std: std(pnls),
    skew: skewness(pnls),
    kurtosis: kurtosis(pnls),
    q01: quantile(pnls, 0.01),
    q05: quantile(pnls, 0.05),
    q50: quantile(pnls, 0.5),
    q95: quantile(pnls, 0.95),
    q99: quantile(pnls, 0.99),
    cvar05: cvar(pnls, 0.05),
    sortino: sortino(pnls),
    maxInventory: mean(maxInv),
  };
}

export function rollingQuantile(
  pnls: number[],
  q: number,
  window = 200
): number[] {
  const out: number[] = [];
  for (let i = window; i <= pnls.length; i++) {
    out.push(quantile(pnls.slice(0, i), q));
  }
  return out;
}

export function bootstrapComparison(
  asPnL: number[],
  naivePnL: number[],
  nResamples = 2000,
  seed = 12345
): BootstrapResult {
  const rng = mulberry32(seed);
  const n = asPnL.length;
  const sortinoDiffs: number[] = [];
  const cvarDiffs: number[] = [];
  let asWins = 0;

  for (let b = 0; b < nResamples; b++) {
    const asS: number[] = [];
    const naiveS: number[] = [];
    for (let i = 0; i < n; i++) {
      const j = Math.floor(rng() * n);
      asS.push(asPnL[j]);
      naiveS.push(naivePnL[j]);
    }
    const sAs = sortino(asS);
    const sNaive = sortino(naiveS);
    sortinoDiffs.push(sAs - sNaive);
    cvarDiffs.push(cvar(naiveS, 0.05) - cvar(asS, 0.05));
    if (sAs > sNaive) asWins++;
  }

  sortinoDiffs.sort((a, b) => a - b);
  cvarDiffs.sort((a, b) => a - b);

  return {
    sortinoDiffMean: mean(sortinoDiffs),
    sortinoDiffCi: [quantile(sortinoDiffs, 0.025), quantile(sortinoDiffs, 0.975)],
    cvar05DiffMean: mean(cvarDiffs),
    cvar05DiffCi: [quantile(cvarDiffs, 0.025), quantile(cvarDiffs, 0.975)],
    asSortinoWinsPct: asWins / nResamples,
  };
}

export function buildValidationNarrative(
  as: DistributionStats,
  naive: DistributionStats,
  bootstrap: BootstrapResult,
  n: number
): string {
  return (
    `Over ${n.toLocaleString()} sessions (shared mid paths, independent fills): ` +
    `AS mean P&L ${as.mean.toFixed(4)} vs naive ${naive.mean.toFixed(4)} — means can look comparable. ` +
    `The 5th percentile is ${naive.q05.toFixed(4)} (naive) vs ${as.q05.toFixed(4)} (AS); ` +
    `CVaR₅% is ${naive.cvar05.toFixed(4)} vs ${as.cvar05.toFixed(4)}. ` +
    `AS wins on Sortino in ${(bootstrap.asSortinoWinsPct * 100).toFixed(1)}% of bootstrap resamples ` +
    `(95% CI on Sortino difference: [${bootstrap.sortinoDiffCi[0].toFixed(4)}, ${bootstrap.sortinoDiffCi[1].toFixed(4)}]). ` +
    `Inventory-aware quoting improves risk-adjusted outcomes by controlling tail losses, not necessarily the mean.`
  );
}

export function runBatch(
  params: SimParams,
  nSessions: number,
  source: "typescript" | "python" = "typescript"
): BatchResult {
  const asPnL: number[] = [];
  const naivePnL: number[] = [];
  const asMaxInv: number[] = [];
  const naiveMaxInv: number[] = [];

  for (let i = 0; i < nSessions; i++) {
    const sessionParams = { ...params, seed: params.seed + i };
    const priceRng = mulberry32(sessionParams.seed);
    const shocks = pregenerateShocks(sessionParams, priceRng);

    const asRes = simulateSession(sessionParams, "as", {
      shocks,
      fillRng: mulberry32(sessionParams.seed + 1009),
      recordPath: false,
    });
    const naiveRes = simulateSession(sessionParams, "naive", {
      shocks,
      fillRng: mulberry32(sessionParams.seed + 2017),
      recordPath: false,
    });

    asPnL.push(asRes.terminalPnl);
    naivePnL.push(naiveRes.terminalPnl);
    asMaxInv.push(asRes.maxAbsInventory);
    naiveMaxInv.push(naiveRes.maxAbsInventory);
  }

  const as = distributionStats(asPnL, asMaxInv);
  const naive = distributionStats(naivePnL, naiveMaxInv);
  const bootstrap = bootstrapComparison(asPnL, naivePnL);

  return {
    params,
    nSessions,
    seed: params.seed,
    source,
    as,
    naive,
    asPnL,
    naivePnL,
    asMaxInv,
    naiveMaxInv,
    rollingQ05As: rollingQuantile(asPnL, 0.05),
    rollingQ05Naive: rollingQuantile(naivePnL, 0.05),
    bootstrap,
    validationNarrative: buildValidationNarrative(as, naive, bootstrap, nSessions),
  };
}
