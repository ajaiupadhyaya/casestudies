from __future__ import annotations

import numpy as np
import pandas as pd

from .backtest import run_spread_backtest
from .cointegration import engle_granger, log_price_series
from .ou import fit_ou, zscore
from .params import PipelineParams


def run_walk_forward(
    prices: pd.DataFrame,
    ticker_a: str,
    ticker_b: str,
    params: PipelineParams,
    oos_start_idx: int,
) -> tuple[pd.Series, pd.Series]:
    """
    Rolling estimate on `walk_estimate_days`, trade next `walk_trade_days`.
    Only segments at/after OOS calendar start contribute to returned series.
    """
    la_full, lb_full = log_price_series(prices, ticker_a, ticker_b)
    idx = prices.index
    W = params.walk_estimate_days
    H = params.walk_trade_days

    pnl_parts: list[pd.Series] = []
    pos_parts: list[pd.Series] = []

    start_bar = max(W, oos_start_idx)
    t = start_bar
    while t + H <= len(idx):
        est_slice = slice(t - W, t)
        trade_slice = slice(t, t + H)

        la_w = la_full.iloc[est_slice]
        lb_w = lb_full.iloc[est_slice]
        beta, intercept, _, _ = engle_granger(la_w, lb_w)
        spread_est = la_w - beta * lb_w - intercept
        ou = fit_ou(spread_est)

        la_t = la_full.iloc[trade_slice]
        lb_t = lb_full.iloc[trade_slice]
        spread_t = la_t - beta * lb_t - intercept
        z_t = zscore(spread_t, ou.mu, ou.sigma)

        _, pnl_seg, pos_seg, _ = run_spread_backtest(
            spread_t, z_t, params.k_entry, params.k_exit, params.cost_bps
        )
        pnl_parts.append(pnl_seg)
        pos_parts.append(pos_seg)
        t += H

    if not pnl_parts:
        empty = pd.Series(dtype=float)
        return empty, empty

    full_pnl = pd.concat(pnl_parts)
    full_pos = pd.concat(pos_parts)
    full_equity = full_pnl.cumsum()
    return full_equity, full_pnl

