import math
from .params import SimParams


def fill_probability(delta: float, dt: float, p: SimParams) -> float:
    lam = p.A * math.exp(-p.k * max(0.0, delta))
    return 1.0 - math.exp(-lam * dt)
