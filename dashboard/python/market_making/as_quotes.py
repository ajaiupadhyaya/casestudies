import math
from .params import SimParams


def reservation_price(mid: float, inventory: float, tau: float, gamma: float, sigma: float) -> float:
    return mid - inventory * gamma * sigma * sigma * tau


def optimal_half_spread(tau: float, gamma: float, sigma: float, kappa: float) -> float:
    term1 = (gamma * sigma * sigma * tau) / 2.0
    term2 = (1.0 / gamma) * math.log(1.0 + gamma / kappa)
    return term1 + term2


def as_quotes(mid: float, inventory: float, tau: float, p: SimParams):
    delta = optimal_half_spread(tau, p.gamma, p.sigma, p.k)
    r = reservation_price(mid, inventory, tau, p.gamma, p.sigma)
    bid = r - delta
    ask = r + delta
    if inventory >= p.q_max:
        bid = mid - delta * 3
    if inventory <= -p.q_max:
        ask = mid + delta * 3
    return r, bid, ask, delta, r - mid


def naive_quotes(mid: float, p: SimParams):
    d = p.delta_naive
    return mid, mid - d, mid + d, d, 0.0
