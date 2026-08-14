import type { SimParams } from "./types";

/** λ(δ) = A exp(-k δ) */
export function intensity(delta: number, params: Pick<SimParams, "A" | "k">): number {
  return params.A * Math.exp(-params.k * Math.max(0, delta));
}

/** P(fill in interval dt) = 1 - exp(-λ δ dt) */
export function fillProbability(
  delta: number,
  dt: number,
  params: Pick<SimParams, "A" | "k">
): number {
  const lam = intensity(delta, params);
  return 1 - Math.exp(-lam * dt);
}

export function sampleFill(
  delta: number,
  dt: number,
  rng: () => number,
  params: Pick<SimParams, "A" | "k">
): boolean {
  return rng() < fillProbability(delta, dt, params);
}
