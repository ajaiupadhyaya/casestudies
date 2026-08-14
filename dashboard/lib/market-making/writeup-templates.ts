import type { BatchResult, SimParams } from "@/lib/market-making/sim/types";
import { optimalHalfSpread } from "@/lib/market-making/sim/as-quotes";

export interface WriteupContent {
  q1: string;
  q2: string;
  q3: string;
  limitations: string;
}

export function generateWriteup(
  params: SimParams,
  batch: BatchResult | null
): WriteupContent {
  const deltaT0 = optimalHalfSpread(params.T, params);
  const deltaTEnd = optimalHalfSpread(0.001, params);

  const tail =
    batch != null
      ? `In your last run (N=${batch.nSessions.toLocaleString()}, seed=${batch.seed}): naive 5th percentile P&L was ${batch.naive.q05.toFixed(4)} vs AS ${batch.as.q05.toFixed(4)}; CVaR₅% ${batch.naive.cvar05.toFixed(4)} vs ${batch.as.cvar05.toFixed(4)}.`
      : "Run Monte Carlo to inject live tail statistics here.";

  const q1 =
    `The reservation price skews because the market maker is indifferent between cash and inventory at $r_t = S_t - q_t \\gamma \\sigma^2 \\tau$, not at mid. ` +
    `With inventory $q_t > 0$, holding shares exposes you to volatility risk over the remaining horizon $\\tau$; you require compensation to buy more, so $r_t$ sits below mid (lower bid/ask center). ` +
    `This prices inventory risk — unwanted exposure to $\\sigma^2$ over $\\tau$ — not a directional view. ${tail}`;

  const q2 =
    `As $\\tau \\to 0$, the spread term $(\\gamma \\sigma^2 \\tau)/2$ collapses: at $\\tau = T$ the model half-spread is ${deltaT0.toFixed(4)}, at $\\tau \\approx 0$ it is ${deltaTEnd.toFixed(4)}. ` +
    `You have less time to offload inventory risk, so you quote tighter to capture flow before the session ends while the inventory penalty $q\\gamma\\sigma^2\\tau$ also vanishes. ` +
    `The log term $(1/\\gamma)\\ln(1+\\gamma/\\kappa)$ reflects order-book elasticity and does not depend on $\\tau$ in this closed form.`;

  const q3 =
    `The framework assumes Poisson arrivals with constant intensity shape $\\lambda(\\delta)=A e^{-k\\delta}$, no informed traders, continuous prices, and no latency/queue priority. ` +
    `Real markets have discrete ticks, volatility clustering, adverse selection when $\\delta$ is tight, and non-stationary $\\kappa$. ` +
    `AS will over-quote width in calm periods and under-protect in toxic flow — production desks add Bayesian $\\kappa$, fill predictors, and hard risk limits beyond this toy.`;

  const limitations =
    `**No limit order book:** fills are Bernoulli with distance-dependent rate, not queue position — would add partial fills and price impact.\n\n` +
    `**No latency:** quotes apply instantly; real P&L loses races and stale quotes.\n\n` +
    `**No queue:** first-in-line matters at each level; we ignore priority.\n\n` +
    `**No informed flow:** toxic fills are not modeled; naive and AS gap would widen against informed volume.`;

  return { q1, q2, q3, limitations };
}
