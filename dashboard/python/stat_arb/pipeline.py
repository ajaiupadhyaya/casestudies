from __future__ import annotations

from typing import Any

import numpy as np
import pandas as pd

from .backtest import run_spread_backtest
from .cointegration import engle_granger, log_price_series
from .data import load_universe
from .metrics import build_validation_narrative, summarize_backtest
from .ou import entry_exit_bands, fit_ou, zscore
from .params import PipelineParams
from .screening import screen_pairs
from .walkforward import run_walk_forward


def _series_to_chart(s: pd.Series) -> list[dict[str, Any]]:
    return [
        {"t": d.strftime("%Y-%m-%d"), "v": float(v) if np.isfinite(v) else None}
        for d, v in s.items()
    ]


def _split_index(n: int, is_fraction: float) -> int:
    return int(n * is_fraction)


def run_pipeline(params: PipelineParams) -> dict[str, Any]:
    prices = load_universe()
    n = len(prices)
    split_idx = _split_index(n, params.is_fraction)
    split_date = prices.index[split_idx]

    screening = screen_pairs(
        prices,
        params.lookback,
        params.min_corr,
        params.max_screen_results,
    )

    total_pairs = len(list(prices.columns)) * (len(prices.columns) - 1) // 2
    passed = len([r for r in screening if r["egPvalue"] < 0.05])

    if params.ticker_a and params.ticker_b:
        ticker_a, ticker_b = params.ticker_a, params.ticker_b
    elif screening:
        ticker_a, ticker_b = screening[0]["tickerA"], screening[0]["tickerB"]
    else:
        cols = list(prices.columns)
        ticker_a, ticker_b = cols[0], cols[1]

    is_prices = prices.iloc[:split_idx]

    la_is, lb_is = log_price_series(is_prices, ticker_a, ticker_b)
    beta, intercept, eg_p, spread_is = engle_granger(la_is, lb_is)
    ou = fit_ou(spread_is)

    la_all, lb_all = log_price_series(prices, ticker_a, ticker_b)
    spread_all = la_all - beta * lb_all - intercept
    z_all = zscore(spread_all, ou.mu, ou.sigma)

    equity_all, pnl_all, positions_all, _ = run_spread_backtest(
        spread_all, z_all, params.k_entry, params.k_exit, params.cost_bps
    )

    is_mask = prices.index < split_date
    oos_mask = prices.index >= split_date

    eq_is = equity_all[is_mask]
    pnl_is = pnl_all[is_mask]
    pos_is = positions_all[is_mask]
    base = float(eq_is.iloc[-1]) if len(eq_is) else 0.0
    eq_oos = equity_all[oos_mask] - base
    pnl_oos = pnl_all[oos_mask]
    pos_oos = positions_all[oos_mask]

    wf_equity, wf_pnl = run_walk_forward(
        prices, ticker_a, ticker_b, params, split_idx
    )

    is_metrics = summarize_backtest(eq_is, pnl_is, pos_is)
    oos_metrics = summarize_backtest(
        eq_oos if len(eq_oos) else pd.Series(dtype=float),
        pnl_oos,
        pos_oos,
    )
    wf_metrics = summarize_backtest(
        wf_equity,
        wf_pnl,
        pd.Series(dtype=float),
    )

    bands = entry_exit_bands(params.k_entry, params.k_exit)
    z_band_upper = [bands["entryUpper"]] * len(z_all)
    z_band_lower = [bands["entryLower"]] * len(z_all)

    return {
        "params": params.to_dict(),
        "source": "python",
        "screening": {
            "totalPairs": total_pairs,
            "passedCointegration": passed,
            "candidates": screening,
        },
        "selected": {
            "tickerA": ticker_a,
            "tickerB": ticker_b,
            "hedgeRatio": round(beta, 4),
            "intercept": round(intercept, 6),
            "egPvalue": round(float(eg_p), 6),
            "ouMu": round(ou.mu, 6),
            "ouSigma": round(ou.sigma, 6),
            "halfLife": round(ou.half_life, 2),
        },
        "split": {
            "date": split_date.strftime("%Y-%m-%d"),
            "isFraction": params.is_fraction,
        },
        "series": {
            "dates": [d.strftime("%Y-%m-%d") for d in prices.index],
            "priceA": _series_to_chart(prices[ticker_a]),
            "priceB": _series_to_chart(prices[ticker_b]),
            "spread": _series_to_chart(spread_all),
            "zscore": _series_to_chart(z_all),
            "zEntryUpper": z_band_upper,
            "zEntryLower": z_band_lower,
            "zExitUpper": [bands["exitUpper"]] * len(z_all),
            "zExitLower": [bands["exitLower"]] * len(z_all),
        },
        "backtest": {
            "inSample": {
                "equity": _series_to_chart(eq_is),
                "metrics": is_metrics,
            },
            "outOfSample": {
                "equity": _series_to_chart(eq_oos),
                "metrics": oos_metrics,
            },
            "walkForward": {
                "equity": _series_to_chart(wf_equity),
                "metrics": wf_metrics,
            },
        },
        "validationNarrative": build_validation_narrative(
            is_metrics, oos_metrics, wf_metrics, (ticker_a, ticker_b)
        ),
    }

