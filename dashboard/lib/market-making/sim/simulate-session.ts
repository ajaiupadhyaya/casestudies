import { asQuotes, naiveQuotes } from "./as-quotes";
import { sampleFill } from "./arrival";
import { mulberry32, normalRandom } from "./rng";
import type {
  FillEvent,
  SessionResult,
  SessionStep,
  SimParams,
  Strategy,
} from "./types";

function markToMarket(cash: number, inventory: number, mid: number): number {
  return cash + inventory * mid;
}

function runSessionWithShocks(
  params: SimParams,
  strategy: Strategy,
  shocks: number[],
  fillRng: () => number,
  recordPath: boolean
): SessionResult {
  const nSteps = Math.max(1, Math.round(params.T / params.dt));
  const steps: SessionStep[] = [];
  const fills: FillEvent[] = [];

  let mid = params.s0;
  let inventory = 0;
  let cash = 0;
  let maxAbsInventory = 0;

  for (let step = 0; step <= nSteps; step++) {
    const t = step * params.dt;
    const tau = Math.max(0, params.T - t);

    const quotes =
      strategy === "as"
        ? asQuotes(mid, inventory, tau, params)
        : naiveQuotes(mid, params);

    const pnl = markToMarket(cash, inventory, mid);
    maxAbsInventory = Math.max(maxAbsInventory, Math.abs(inventory));

    if (recordPath) {
      steps.push({
        step,
        t,
        tau,
        mid,
        reservation: quotes.reservation,
        bid: quotes.bid,
        ask: quotes.ask,
        deltaHalf: quotes.deltaHalf,
        skew: quotes.skew,
        inventory,
        cash,
        pnl,
      });
    }

    if (step === nSteps) break;

    const bidDist = mid - quotes.bid;
    const askDist = quotes.ask - mid;

    if (inventory < params.qMax && sampleFill(bidDist, params.dt, fillRng, params)) {
      cash -= quotes.bid;
      inventory += 1;
      fills.push({ step, side: "bid", price: quotes.bid, qty: 1 });
    }
    if (inventory > -params.qMax && sampleFill(askDist, params.dt, fillRng, params)) {
      cash += quotes.ask;
      inventory -= 1;
      fills.push({ step, side: "ask", price: quotes.ask, qty: 1 });
    }

    mid += params.sigma * Math.sqrt(params.dt) * shocks[step];
  }

  const terminalPnl = markToMarket(cash, inventory, mid);

  return {
    strategy,
    steps,
    fills,
    terminalPnl,
    maxAbsInventory,
  };
}

export function pregenerateShocks(params: SimParams, rng: () => number): number[] {
  const nSteps = Math.max(1, Math.round(params.T / params.dt));
  const shocks: number[] = [];
  for (let step = 0; step < nSteps; step++) {
    shocks.push(normalRandom(rng));
  }
  return shocks;
}

export function simulateSession(
  params: SimParams,
  strategy: Strategy,
  options?: { priceRng?: () => number; fillRng?: () => number; recordPath?: boolean; shocks?: number[] }
): SessionResult {
  const recordPath = options?.recordPath ?? true;
  const priceRng = options?.priceRng ?? mulberry32(params.seed);
  const fillRng = options?.fillRng ?? mulberry32(params.seed + 999983);
  const shocks = options?.shocks ?? pregenerateShocks(params, priceRng);

  return runSessionWithShocks(params, strategy, shocks, fillRng, recordPath);
}

export function simulateSessionPair(
  params: SimParams,
  recordPath = false
): { as: SessionResult; naive: SessionResult } {
  const priceRng = mulberry32(params.seed);
  const shocks = pregenerateShocks(params, priceRng);
  const as = simulateSession(params, "as", {
    shocks,
    fillRng: mulberry32(params.seed + 1009),
    recordPath,
  });
  const naive = simulateSession(params, "naive", {
    shocks,
    fillRng: mulberry32(params.seed + 2017),
    recordPath,
  });
  return { as, naive };
}
