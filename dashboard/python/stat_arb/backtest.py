from __future__ import annotations

import numpy as np
import pandas as pd


def run_spread_backtest(
    spread: pd.Series,
    z: pd.Series,
    k_entry: float,
    k_exit: float,
    cost_bps: float,
) -> tuple[pd.Series, pd.Series, pd.Series, pd.DataFrame]:
    """
    Mean-reversion on z-scored spread.
    Long spread (+1) when z < -k_entry; short (-1) when z > k_entry; flat near zero.
    P&L_t = pos_{t-1} * Δspread_t - cost * |Δpos|.
    """
    idx = spread.index
    positions = np.zeros(len(idx))
    pos = 0.0
    zvals = z.reindex(idx).values
    dspread = spread.diff().fillna(0.0).values
    cost_rate = cost_bps / 10_000.0
    pnl = np.zeros(len(idx))
    trades: list[dict] = []

    for i in range(1, len(idx)):
        zi = zvals[i]
        prev = pos
        if pos == 0:
            if zi <= -k_entry:
                pos = 1.0
            elif zi >= k_entry:
                pos = -1.0
        elif pos > 0:
            if zi >= -k_exit:
                pos = 0.0
        else:
            if zi <= k_exit:
                pos = 0.0

        positions[i] = pos
        turnover = abs(pos - prev)
        pnl[i] = prev * dspread[i] - cost_rate * turnover
        if turnover > 0:
            trades.append({"date": str(idx[i].date()), "side": "enter" if pos != 0 else "exit"})

    equity = pd.Series(np.cumsum(pnl), index=idx, name="equity")
    daily_pnl = pd.Series(pnl, index=idx, name="pnl")
    pos_series = pd.Series(positions, index=idx, name="position")
    trade_log = pd.DataFrame(trades)
    return equity, daily_pnl, pos_series, trade_log
