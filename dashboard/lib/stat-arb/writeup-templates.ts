import type { PipelineResult } from "./types";

export interface WriteupContent {
  q1: string;
  q2: string;
  q3: string;
  limitations: string;
}

export function generateWriteup(result: PipelineResult | null): WriteupContent {
  const sel = result?.selected;
  const is = result?.backtest.inSample.metrics;
  const oos = result?.backtest.outOfSample.metrics;

  const stats =
    result && is && oos
      ? `Last run (${sel?.tickerA}/${sel?.tickerB}): IS Sharpe ${is.sharpe.toFixed(2)}, OOS ${oos.sharpe.toFixed(2)}, hit rate IS ${(is.hitRate * 100).toFixed(0)}% / OOS ${(oos.hitRate * 100).toFixed(0)}%, turnover OOS ${oos.turnover.toFixed(2)}.`
      : "Run the pipeline to inject live statistics.";

  return {
    q1:
      "Correlation measures co-movement of returns; two stocks can move together yet the spread need not be stationary. " +
      "Cointegration requires a linear combination of prices (here, log prices with an OLS hedge ratio) that is mean-reverting — " +
      "the right object for a pairs trade. High correlation with a drifting spread still loses money. " +
      stats,

    q2:
      "Most pairs fail live because the economic link decays (mergers, regime shifts), relationships are crowded and arbitraged away, " +
      "transaction costs and financing eat small edges, and estimated hedge ratios drift OOS. " +
      "A strong in-sample backtest often reflects noise and multiple testing across many pair screens — " +
      `this universe screened ${result?.screening.totalPairs ?? 276} pairs; only ${result?.screening.passedCointegration ?? "few"} passed EG at 5% on the latest window.`,

    q3:
      `Entry at ±${result?.params.kEntry ?? 2}σ and exit at ±${result?.params.kExit ?? 0.5}σ trades off frequency vs edge: ` +
      "wider entry means fewer but higher-conviction trades; tighter exit realizes gains faster but chops winners. " +
      (oos
        ? `At current settings, OOS produced ${oos.nTrades} position changes with Sharpe ${oos.sharpe.toFixed(2)} — compare to IS ${is?.sharpe.toFixed(2) ?? "—"} before tuning.`
        : "Adjust k_entry / k_exit and re-run to see turnover respond."),

    limitations:
      "**Survivorship:** tickers are today's liquid names, not historical index membership.\n\n" +
      "**Cointegration stability:** EG is estimated on a rolling window; structural breaks are not modeled.\n\n" +
      "**Costs:** flat bps per turnover is a stub — no borrow, impact, or latency.\n\n" +
      "**Execution:** unit spread position, not share-neutral baskets with corporate actions.",
  };
}
