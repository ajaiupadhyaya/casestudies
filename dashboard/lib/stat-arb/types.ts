export interface PipelineParams {
  lookback: number;
  kEntry: number;
  kExit: number;
  costBps: number;
  isFraction: number;
  walkEstimateDays: number;
  walkTradeDays: number;
  minCorr: number;
  maxScreenResults: number;
  seed: number;
  tickerA?: string | null;
  tickerB?: string | null;
}

export interface ScreenCandidate {
  tickerA: string;
  tickerB: string;
  corr: number;
  egPvalue: number;
  hedgeRatio: number;
  halfLife: number;
  adfSpreadStd: number;
}

export interface BacktestMetrics {
  totalPnl: number;
  sharpe: number;
  maxDrawdown: number;
  hitRate: number;
  turnover: number;
  nDays: number;
  nTrades: number;
}

export interface SeriesPoint {
  t: string;
  v: number | null;
}

export interface PipelineResult {
  params: PipelineParams;
  source: string;
  screening: {
    totalPairs: number;
    passedCointegration: number;
    candidates: ScreenCandidate[];
  };
  selected: {
    tickerA: string;
    tickerB: string;
    hedgeRatio: number;
    intercept: number;
    egPvalue: number;
    ouMu: number;
    ouSigma: number;
    halfLife: number;
  };
  split: { date: string; isFraction: number };
  series: {
    dates: string[];
    priceA: SeriesPoint[];
    priceB: SeriesPoint[];
    spread: SeriesPoint[];
    zscore: SeriesPoint[];
    zEntryUpper: number[];
    zEntryLower: number[];
    zExitUpper: number[];
    zExitLower: number[];
  };
  backtest: {
    inSample: { equity: SeriesPoint[]; metrics: BacktestMetrics };
    outOfSample: { equity: SeriesPoint[]; metrics: BacktestMetrics };
    walkForward: { equity: SeriesPoint[]; metrics: BacktestMetrics };
  };
  validationNarrative: string;
}

export const DEFAULT_PARAMS: PipelineParams = {
  lookback: 252,
  kEntry: 2.0,
  kExit: 0.5,
  costBps: 10.0,
  isFraction: 0.7,
  walkEstimateDays: 252,
  walkTradeDays: 63,
  minCorr: 0.5,
  maxScreenResults: 15,
  seed: 42,
  tickerA: null,
  tickerB: null,
};
