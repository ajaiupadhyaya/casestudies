import numpy as np
from scipy import stats


def distribution_stats(pnls: np.ndarray, max_inv: np.ndarray) -> dict:
    q01, q05, q50, q95, q99 = np.quantile(pnls, [0.01, 0.05, 0.5, 0.95, 0.99])
    tail = pnls[pnls <= q05]
    cvar05 = float(np.mean(tail)) if len(tail) else float(q05)
    downside = pnls[pnls < 0]
    ds = float(np.sqrt(np.mean(downside**2))) if len(downside) else 0.0
    m = float(np.mean(pnls))
    sortino = m / ds if ds > 0 else (float("inf") if m > 0 else 0.0)

    return {
        "mean": m,
        "std": float(np.std(pnls)),
        "skew": float(stats.skew(pnls)),
        "kurtosis": float(stats.kurtosis(pnls)),
        "q01": float(q01),
        "q05": float(q05),
        "q50": float(q50),
        "q95": float(q95),
        "q99": float(q99),
        "cvar05": cvar05,
        "sortino": float(sortino) if np.isfinite(sortino) else 999.0,
        "maxInventory": float(np.mean(max_inv)),
    }


def rolling_quantile(pnls: list[float], q: float, window: int = 200) -> list[float]:
    arr = np.array(pnls)
    out = []
    for i in range(window, len(arr) + 1):
        out.append(float(np.quantile(arr[:i], q)))
    return out


def bootstrap_comparison(as_pnl: np.ndarray, naive_pnl: np.ndarray, n_resamples: int = 2000, seed: int = 12345) -> dict:
    rng = np.random.default_rng(seed)
    n = len(as_pnl)
    sortino_diffs = []
    cvar_diffs = []
    as_wins = 0

    def sortino(x):
        m = np.mean(x)
        d = x[x < 0]
        ds = np.sqrt(np.mean(d**2)) if len(d) else 0.0
        return m / ds if ds > 0 else (float("inf") if m > 0 else 0.0)

    def cvar(x, alpha=0.05):
        q = np.quantile(x, alpha)
        tail = x[x <= q]
        return float(np.mean(tail)) if len(tail) else float(q)

    for _ in range(n_resamples):
        idx = rng.integers(0, n, size=n)
        a = as_pnl[idx]
        nv = naive_pnl[idx]
        s_a, s_n = sortino(a), sortino(nv)
        sortino_diffs.append(s_a - s_n)
        cvar_diffs.append(cvar(nv) - cvar(a))
        if s_a > s_n:
            as_wins += 1

    sortino_diffs = np.array(sortino_diffs)
    cvar_diffs = np.array(cvar_diffs)

    return {
        "sortinoDiffMean": float(np.mean(sortino_diffs)),
        "sortinoDiffCi": [float(np.quantile(sortino_diffs, 0.025)), float(np.quantile(sortino_diffs, 0.975))],
        "cvar05DiffMean": float(np.mean(cvar_diffs)),
        "cvar05DiffCi": [float(np.quantile(cvar_diffs, 0.025)), float(np.quantile(cvar_diffs, 0.975))],
        "asSortinoWinsPct": as_wins / n_resamples,
    }


def build_validation_narrative(as_s: dict, naive_s: dict, boot: dict, n: int) -> str:
    return (
        f"Over {n:,} sessions (shared mid paths, independent fills): "
        f"AS mean P&L {as_s['mean']:.4f} vs naive {naive_s['mean']:.4f} — means can look comparable. "
        f"The 5th percentile is {naive_s['q05']:.4f} (naive) vs {as_s['q05']:.4f} (AS); "
        f"CVaR₅% is {naive_s['cvar05']:.4f} vs {as_s['cvar05']:.4f}. "
        f"AS wins on Sortino in {boot['asSortinoWinsPct'] * 100:.1f}% of bootstrap resamples "
        f"(95% CI on Sortino difference: [{boot['sortinoDiffCi'][0]:.4f}, {boot['sortinoDiffCi'][1]:.4f}]). "
        f"Inventory-aware quoting improves risk-adjusted outcomes by controlling tail losses, not necessarily the mean."
    )
