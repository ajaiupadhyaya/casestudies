from __future__ import annotations

import math
from typing import Any

import numpy as np
import pandas as pd


def sharpe_ratio(daily_pnl: pd.Series, annual_factor: float = 252.0) -> float:
    r = daily_pnl.dropna()
    if len(r) < 2:
        return 0.0
    mu = r.mean()
    sd = r.std(ddof=1)
    if sd < 1e-12:
        return 0.0
    return float((mu / sd) * math.sqrt(annual_factor))


def max_drawdown(equity: pd.Series) -> float:
    if equity.empty:
        return 0.0
    peak = equity.cummax()
    dd = equity - peak
    return float(dd.min())


def hit_rate(daily_pnl: pd.Series) -> float:
    r = daily_pnl[daily_pnl != 0]
    if len(r) == 0:
        return 0.0
    return float((r > 0).mean())


def turnover(positions: pd.Series) -> float:
    if len(positions) < 2:
        return 0.0
    return float(positions.diff().abs().sum() / max(len(positions), 1))


def summarize_backtest(
    equity: pd.Series,
    daily_pnl: pd.Series,
    positions: pd.Series,
) -> dict[str, Any]:
    total_pnl = float(equity.iloc[-1]) if len(equity) else 0.0
    return {
        "totalPnl": total_pnl,
        "sharpe": sharpe_ratio(daily_pnl),
        "maxDrawdown": max_drawdown(equity),
        "hitRate": hit_rate(daily_pnl),
        "turnover": turnover(positions),
        "nDays": int(len(equity)),
        "nTrades": int((positions.diff().abs() > 0).sum()),
    }


def build_validation_narrative(
    is_metrics: dict[str, Any],
    oos_metrics: dict[str, Any],
    wf_metrics: dict[str, Any],
    pair: tuple[str, str],
) -> str:
    a, b = pair
    is_sh = is_metrics["sharpe"]
    oos_sh = oos_metrics["sharpe"]
    wf_sh = wf_metrics["sharpe"]
    gap = oos_sh - is_sh
    return (
        f"Pair {a}/{b}: in-sample Sharpe {is_sh:.2f} vs out-of-sample {oos_sh:.2f} "
        f"(Δ {gap:+.2f}). Walk-forward OOS Sharpe {wf_sh:.2f} is the headline — "
        f"only OOS counts for validation. "
        + (
            "OOS weaker than IS is expected; closing that gap by tuning thresholds is overfitting."
            if oos_sh < is_sh
            else "OOS ≥ IS is unusual — treat with skepticism and check trade count."
        )
    )
