from dataclasses import dataclass, asdict
from typing import Any


@dataclass
class SimParams:
    gamma: float = 0.1
    sigma: float = 0.02
    A: float = 1.0
    k: float = 1.5
    T: float = 1.0
    dt: float = 1.0 / 390.0
    q_max: int = 50
    delta_naive: float = 0.012
    s0: float = 100.0
    seed: int = 42

    def to_dict(self) -> dict[str, Any]:
        d = asdict(self)
        return {
            "gamma": d["gamma"],
            "sigma": d["sigma"],
            "A": d["A"],
            "k": d["k"],
            "T": d["T"],
            "dt": d["dt"],
            "qMax": int(d["q_max"]),
            "deltaNaive": d["delta_naive"],
            "s0": d["s0"],
            "seed": d["seed"],
        }

    @classmethod
    def from_dict(cls, d: dict[str, Any]) -> "SimParams":
        return cls(
            gamma=float(d.get("gamma", 0.1)),
            sigma=float(d.get("sigma", 0.02)),
            A=float(d.get("A", 1.0)),
            k=float(d.get("k", 1.5)),
            T=float(d.get("T", 1.0)),
            dt=float(d.get("dt", 1.0 / 390.0)),
            q_max=int(d.get("qMax", d.get("q_max", 50))),
            delta_naive=float(d.get("deltaNaive", d.get("delta_naive", 0.012))),
            s0=float(d.get("s0", 100.0)),
            seed=int(d.get("seed", 42)),
        )
