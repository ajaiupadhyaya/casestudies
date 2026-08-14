import math
import numpy as np
from .params import SimParams
from .as_quotes import as_quotes, naive_quotes
from .arrival import fill_probability


def _mark_to_market(cash: float, inventory: float, mid: float) -> float:
    return cash + inventory * mid


def pregenerate_shocks(p: SimParams, rng: np.random.Generator) -> np.ndarray:
    n_steps = max(1, int(round(p.T / p.dt)))
    return rng.standard_normal(n_steps)


def simulate_session(
    p: SimParams,
    strategy: str,
    rng_price: np.random.Generator | None = None,
    rng_fill: np.random.Generator | None = None,
    shocks: np.ndarray | None = None,
) -> tuple[float, float]:
    n_steps = max(1, int(round(p.T / p.dt)))
    if rng_price is None:
        rng_price = np.random.default_rng(p.seed)
    if rng_fill is None:
        rng_fill = np.random.default_rng(p.seed + 999983)
    if shocks is None:
        shocks = pregenerate_shocks(p, rng_price)

    mid = p.s0
    inventory = 0.0
    cash = 0.0
    max_abs_inv = 0.0

    for step in range(n_steps + 1):
        t = step * p.dt
        tau = max(0.0, p.T - t)

        if strategy == "as":
            r, bid, ask, delta, _ = as_quotes(mid, inventory, tau, p)
        else:
            r, bid, ask, delta, _ = naive_quotes(mid, p)

        max_abs_inv = max(max_abs_inv, abs(inventory))

        if step == n_steps:
            break

        bid_dist = mid - bid
        ask_dist = ask - mid

        if inventory < p.q_max and rng_fill.random() < fill_probability(bid_dist, p.dt, p):
            cash -= bid
            inventory += 1.0
        if inventory > -p.q_max and rng_fill.random() < fill_probability(ask_dist, p.dt, p):
            cash += ask
            inventory -= 1.0

        mid += p.sigma * math.sqrt(p.dt) * shocks[step]

    return _mark_to_market(cash, inventory, mid), max_abs_inv


def simulate_session_pair(p: SimParams) -> tuple[tuple[float, float], tuple[float, float]]:
    rng_price = np.random.default_rng(p.seed)
    shocks = pregenerate_shocks(p, rng_price)
    as_res = simulate_session(
        p, "as", shocks=shocks, rng_fill=np.random.default_rng(p.seed + 1009)
    )
    naive_res = simulate_session(
        p, "naive", shocks=shocks, rng_fill=np.random.default_rng(p.seed + 2017)
    )
    return as_res, naive_res
