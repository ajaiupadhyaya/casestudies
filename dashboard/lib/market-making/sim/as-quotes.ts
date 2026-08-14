import type { SimParams } from "./types";

/**
 * Avellaneda–Stoikov (2008) finite-horizon quotes.
 * κ ≡ k (exponential intensity λ(δ) = A exp(-k δ)).
 */
export function reservationPrice(
  mid: number,
  inventory: number,
  tau: number,
  params: Pick<SimParams, "gamma" | "sigma">
): number {
  const { gamma, sigma } = params;
  return mid - inventory * gamma * sigma * sigma * tau;
}

export function optimalHalfSpread(
  tau: number,
  params: Pick<SimParams, "gamma" | "sigma" | "k">
): number {
  const { gamma, sigma, k: kappa } = params;
  const term1 = (gamma * sigma * sigma * tau) / 2;
  const term2 = (1 / gamma) * Math.log(1 + gamma / kappa);
  return term1 + term2;
}

export function asQuotes(
  mid: number,
  inventory: number,
  tau: number,
  params: SimParams
): { reservation: number; bid: number; ask: number; deltaHalf: number; skew: number } {
  const deltaHalf = optimalHalfSpread(tau, params);
  const reservation = reservationPrice(mid, inventory, tau, params);
  let bid = reservation - deltaHalf;
  let ask = reservation + deltaHalf;

  if (inventory >= params.qMax) {
    bid = mid - deltaHalf * 3;
  }
  if (inventory <= -params.qMax) {
    ask = mid + deltaHalf * 3;
  }

  return {
    reservation,
    bid,
    ask,
    deltaHalf,
    skew: reservation - mid,
  };
}

export function naiveQuotes(
  mid: number,
  params: Pick<SimParams, "deltaNaive">
): { reservation: number; bid: number; ask: number; deltaHalf: number; skew: number } {
  const d = params.deltaNaive;
  return {
    reservation: mid,
    bid: mid - d,
    ask: mid + d,
    deltaHalf: d,
    skew: 0,
  };
}

/** Closed-form heatmap helpers */
export function spreadSurface(
  tau: number,
  _q: number,
  params: Pick<SimParams, "gamma" | "sigma" | "k">
): number {
  return optimalHalfSpread(tau, params);
}

export function skewSurface(
  mid: number,
  q: number,
  tau: number,
  params: Pick<SimParams, "gamma" | "sigma">
): number {
  return reservationPrice(mid, q, tau, params) - mid;
}
