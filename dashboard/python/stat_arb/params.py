from __future__ import annotations

from dataclasses import asdict, dataclass
from typing import Any


@dataclass
class PipelineParams:
    lookback: int = 252
    k_entry: float = 2.0
    k_exit: float = 0.5
    cost_bps: float = 10.0
    is_fraction: float = 0.7
    walk_estimate_days: int = 252
    walk_trade_days: int = 63
    min_corr: float = 0.5
    max_screen_results: int = 15
    seed: int = 42
    ticker_a: str | None = None
    ticker_b: str | None = None

    def to_dict(self) -> dict[str, Any]:
        d = asdict(self)
        return {
            "lookback": d["lookback"],
            "kEntry": d["k_entry"],
            "kExit": d["k_exit"],
            "costBps": d["cost_bps"],
            "isFraction": d["is_fraction"],
            "walkEstimateDays": d["walk_estimate_days"],
            "walkTradeDays": d["walk_trade_days"],
            "minCorr": d["min_corr"],
            "maxScreenResults": d["max_screen_results"],
            "seed": d["seed"],
            "tickerA": d["ticker_a"],
            "tickerB": d["ticker_b"],
        }

    @classmethod
    def from_dict(cls, d: dict[str, Any]) -> "PipelineParams":
        return cls(
            lookback=int(d.get("lookback", 252)),
            k_entry=float(d.get("kEntry", d.get("k_entry", 2.0))),
            k_exit=float(d.get("kExit", d.get("k_exit", 0.5))),
            cost_bps=float(d.get("costBps", d.get("cost_bps", 10.0))),
            is_fraction=float(d.get("isFraction", d.get("is_fraction", 0.7))),
            walk_estimate_days=int(
                d.get("walkEstimateDays", d.get("walk_estimate_days", 252))
            ),
            walk_trade_days=int(d.get("walkTradeDays", d.get("walk_trade_days", 63))),
            min_corr=float(d.get("minCorr", d.get("min_corr", 0.5))),
            max_screen_results=int(
                d.get("maxScreenResults", d.get("max_screen_results", 15))
            ),
            seed=int(d.get("seed", 42)),
            ticker_a=d.get("tickerA", d.get("ticker_a")),
            ticker_b=d.get("tickerB", d.get("ticker_b")),
        )
