from __future__ import annotations

from dataclasses import dataclass

import numpy as np
import pandas as pd


@dataclass
class OUParams:
    mu: float
    kappa: float
    sigma: float
    half_life: float


def fit_ou(spread: pd.Series) -> OUParams:
    """Discrete OU via AR(1) on levels: Δs = a + b·s_{t-1} + ε."""
    s = spread.dropna().values
    if len(s) < 30:
        raise ValueError("Need at least 30 spread observations for OU fit")

    s_lag = s[:-1]
    ds = np.diff(s)
    X = np.column_stack([np.ones(len(s_lag)), s_lag])
    coef, _, _, _ = np.linalg.lstsq(X, ds, rcond=None)
    a, b = float(coef[0]), float(coef[1])

    # Δs = a + b·s_lag  => mean reversion if b < 0
    kappa = -b if b < 0 else 1e-6
    mu = a / kappa if abs(kappa) > 1e-12 else float(np.mean(s))
    resid = ds - (a + b * s_lag)
    sigma = float(np.std(resid, ddof=1))
    half_life = float(np.log(2) / kappa) if kappa > 1e-12 else float("inf")
    return OUParams(mu=mu, kappa=kappa, sigma=sigma, half_life=half_life)


def zscore(spread: pd.Series, mu: float, sigma: float) -> pd.Series:
    sig = sigma if sigma > 1e-12 else float(spread.std(ddof=1)) or 1e-12
    return (spread - mu) / sig


def entry_exit_bands(k_entry: float, k_exit: float) -> dict[str, float]:
    return {
        "entryUpper": k_entry,
        "entryLower": -k_entry,
        "exitUpper": k_exit,
        "exitLower": -k_exit,
    }
