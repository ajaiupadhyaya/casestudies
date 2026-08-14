export type Strategy = "as" | "naive";

export interface SimParams {
  gamma: number;
  sigma: number;
  A: number;
  k: number;
  T: number;
  dt: number;
  qMax: number;
  deltaNaive: number;
  s0: number;
  seed: number;
}

export interface FillEvent {
  step: number;
  side: "bid" | "ask";
  price: number;
  qty: number;
}

export interface SessionStep {
  step: number;
  t: number;
  tau: number;
  mid: number;
  reservation: number;
  bid: number;
  ask: number;
  deltaHalf: number;
  skew: number;
  inventory: number;
  cash: number;
  pnl: number;
}

export interface SessionResult {
  strategy: Strategy;
  steps: SessionStep[];
  fills: FillEvent[];
  terminalPnl: number;
  maxAbsInventory: number;
}

export interface DistributionStats {
  mean: number;
  std: number;
  skew: number;
  kurtosis: number;
  q01: number;
  q05: number;
  q50: number;
  q95: number;
  q99: number;
  cvar05: number;
  sortino: number;
  maxInventory: number;
}

export interface BootstrapResult {
  sortinoDiffMean: number;
  sortinoDiffCi: [number, number];
  cvar05DiffMean: number;
  cvar05DiffCi: [number, number];
  asSortinoWinsPct: number;
}

export interface BatchResult {
  params: SimParams;
  nSessions: number;
  seed: number;
  source: "python" | "typescript";
  as: DistributionStats;
  naive: DistributionStats;
  asPnL: number[];
  naivePnL: number[];
  asMaxInv: number[];
  naiveMaxInv: number[];
  rollingQ05As: number[];
  rollingQ05Naive: number[];
  bootstrap: BootstrapResult;
  validationNarrative: string;
}

export const DEFAULT_PARAMS: SimParams = {
  gamma: 0.1,
  sigma: 0.02,
  A: 1.0,
  k: 1.5,
  T: 1.0,
  dt: 1 / 390,
  qMax: 50,
  deltaNaive: 0.012,
  s0: 100,
  seed: 42,
};

export const DEFAULT_BATCH_N = 10000;
