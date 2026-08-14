from __future__ import annotations

import itertools
from typing import Any

import numpy as np
import pandas as pd

from .cointegration import engle_granger, log_price_series
from .ou import fit_ou


def screen_pairs(
    prices: pd.DataFrame,
    lookback: int,
    min_corr: float,
    max_results: int,
) -> list[dict[str, Any]]:
    """Rank pairs by Engle–Granger p-value on the last `lookback` days."""
    window = prices.iloc[-lookback:] if len(prices) > lookback else prices
    tickers = list(window.columns)
    results: list[dict[str, Any]] = []

    log_rets = np.log(window).diff().dropna()

    for a, b in itertools.combinations(tickers, 2):
        if a not in log_rets.columns or b not in log_rets.columns:
            continue
        corr = float(log_rets[a].corr(log_rets[b]))
        if np.isnan(corr) or corr < min_corr:
            continue
        try:
            la, lb = log_price_series(window, a, b)
            beta, intercept, pvalue, spread = engle_granger(la, lb)
            ou = fit_ou(spread)
        except Exception:
            continue

        results.append(
            {
                "tickerA": a,
                "tickerB": b,
                "corr": round(corr, 4),
                "egPvalue": round(pvalue, 6),
                "hedgeRatio": round(beta, 4),
                "halfLife": round(ou.half_life, 2),
                "adfSpreadStd": round(float(spread.std()), 6),
            }
        )

    results.sort(key=lambda r: (r["egPvalue"], -r["corr"]))
    return results[:max_results]
