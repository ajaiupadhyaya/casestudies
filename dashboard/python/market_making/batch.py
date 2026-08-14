#!/usr/bin/env python3
"""Monte Carlo batch runner — JSON stdout for API integration."""
from __future__ import annotations

import argparse
import json
import sys

import numpy as np

from .params import SimParams
from .session import simulate_session, pregenerate_shocks
from .metrics import (
    distribution_stats,
    rolling_quantile,
    bootstrap_comparison,
    build_validation_narrative,
)


def run_batch(p: SimParams, n_sessions: int) -> dict:
    as_pnls = []
    naive_pnls = []
    as_max_inv = []
    naive_max_inv = []

    for i in range(n_sessions):
        sp = SimParams(**{**p.__dict__, "seed": p.seed + i})
        rng_price = np.random.default_rng(sp.seed)
        shocks = pregenerate_shocks(sp, rng_price)

        pnl_as, max_as = simulate_session(
            sp, "as", shocks=shocks, rng_fill=np.random.default_rng(sp.seed + 1009)
        )
        pnl_naive, max_nv = simulate_session(
            sp, "naive", shocks=shocks, rng_fill=np.random.default_rng(sp.seed + 2017)
        )

        as_pnls.append(pnl_as)
        naive_pnls.append(pnl_naive)
        as_max_inv.append(max_as)
        naive_max_inv.append(max_nv)

    as_arr = np.array(as_pnls)
    naive_arr = np.array(naive_pnls)

    as_stats = distribution_stats(as_arr, np.array(as_max_inv))
    naive_stats = distribution_stats(naive_arr, np.array(naive_max_inv))
    boot = bootstrap_comparison(as_arr, naive_arr)

    return {
        "params": p.to_dict(),
        "nSessions": n_sessions,
        "seed": p.seed,
        "source": "python",
        "as": as_stats,
        "naive": naive_stats,
        "asPnL": as_pnls,
        "naivePnL": naive_pnls,
        "asMaxInv": as_max_inv,
        "naiveMaxInv": naive_max_inv,
        "rollingQ05As": rolling_quantile(as_pnls, 0.05),
        "rollingQ05Naive": rolling_quantile(naive_pnls, 0.05),
        "bootstrap": boot,
        "validationNarrative": build_validation_narrative(as_stats, naive_stats, boot, n_sessions),
    }


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--json", action="store_true")
    parser.add_argument("--params", type=str, default="{}")
    parser.add_argument("--n", type=int, default=10000)
    args = parser.parse_args()

    params_dict = json.loads(args.params) if args.params else {}
    p = SimParams.from_dict(params_dict)

    result = run_batch(p, args.n)
    print(json.dumps(result))
    return 0


if __name__ == "__main__":
    sys.exit(main())
