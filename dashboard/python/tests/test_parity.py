"""Parity checks: Python quotes vs TS golden values."""
import json
import math
import sys
from pathlib import Path

import pytest

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from market_making.params import SimParams
from market_making.as_quotes import reservation_price, optimal_half_spread
from market_making.arrival import fill_probability

FIXTURES = json.loads(
    (Path(__file__).resolve().parents[1] / "../lib/market-making/sim/parity-fixtures.json").read_text()
)


def test_reservation_and_spread():
    p = SimParams.from_dict(FIXTURES["params"])
    mid = FIXTURES["mid"]
    q = FIXTURES["inventory"]
    tau = FIXTURES["tau"]

    r = reservation_price(mid, q, tau, p.gamma, p.sigma)
    d = optimal_half_spread(tau, p.gamma, p.sigma, p.k)
    fp = fill_probability(mid - (r - d), p.dt, p)

    exp = FIXTURES["expected"]
    assert abs(r - exp["reservation"]) < 0.01
    assert abs(d - exp["deltaHalf"]) < 0.001
    assert abs(fp - exp["fillProb"]) < 0.002
