from __future__ import annotations

import numpy as np
import pandas as pd
from statsmodels.tsa.stattools import coint


def log_price_series(prices: pd.DataFrame, a: str, b: str) -> tuple[pd.Series, pd.Series]:
    la = np.log(prices[a].astype(float))
    lb = np.log(prices[b].astype(float))
    return la, lb


def engle_granger(
    log_a: pd.Series,
    log_b: pd.Series,
) -> tuple[float, float, float, pd.Series]:
    """
    OLS hedge on log prices; Engle–Granger cointegration test.

    Returns (beta, intercept, p_value, spread_series).
    spread_t = log_a_t - beta * log_b_t - intercept  (stationary residual).
    """
    y = log_a.values
    x = log_b.values
    X = np.column_stack([np.ones(len(x)), x])
    coef, _, _, _ = np.linalg.lstsq(X, y, rcond=None)
    intercept, beta = float(coef[0]), float(coef[1])
    spread = log_a - beta * log_b - intercept
    _, pvalue, _ = coint(log_a, log_b)
    return beta, intercept, float(pvalue), spread
