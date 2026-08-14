import type { CaseStudy } from "@/types/case-study";

const defaultSections = (
  overrides?: Partial<CaseStudy["sections"][number]>[]
): CaseStudy["sections"] => [
  {
    id: "overview",
    title: "Overview",
    description: "Context, objective, and current status.",
  },
  {
    id: "methodology",
    title: "Methodology",
    description: "Models, assumptions, and in-scope methods.",
  },
  {
    id: "parameters",
    title: "Parameters",
    description: "Interactive controls for simulation and sensitivity.",
  },
  {
    id: "models",
    title: "Models & outputs",
    description: "Charts, distributions, and primary results.",
  },
  {
    id: "validation",
    title: "Validation",
    description: "Benchmarks, distributional checks, and evidence.",
  },
  {
    id: "writeup",
    title: "Write-up",
    description: "Answers to the brief’s required questions.",
  },
  {
    id: "limitations",
    title: "Honest limitations",
    description: "Gap between simulation and production desk reality.",
  },
];

export const CASE_STUDIES: CaseStudy[] = [
  {
    slug: "market-making",
    number: 1,
    title: "Market-Making Inventory & Quoting Simulator",
    shortTitle: "Market making",
    pillar: "microstructure",
    status: "complete",
    context:
      "An electronic market maker posts two-sided quotes and earns the spread, but every fill changes inventory. Quoting is an inventory-control problem under uncertainty.",
    objective:
      "Build an interactive simulation of a single-asset market maker that quotes optimally as a function of inventory and time horizon.",
    inScope: [
      "Simulated price process and order-flow model (fill probability vs. quote distance)",
      "Avellaneda–Stoikov reservation price and optimal spread",
      "Naive fixed symmetric spread benchmark",
      "Many-session P&L distribution (not a single path)",
    ],
    interactiveParams: [
      "Risk-aversion coefficient",
      "Volatility",
      "Order-arrival intensity",
      "Time horizon",
      "Inventory limits",
    ],
    deliverables: [
      "Real-time quote skew as inventory builds",
      "Inventory path over a session",
      "Terminal P&L distribution: optimal vs. naive (mean, variance, tails)",
    ],
    validationStandard:
      "Demonstrate inventory-aware quoting beats naive on risk-adjusted P&L across the full distribution — stable over enough sessions.",
    writeupQuestions: [
      "Why does the reservation price skew with inventory?",
      "What happens to the optimal spread as session-end approaches, and why?",
      "Where does Avellaneda–Stoikov break against real markets?",
    ],
    limitationsPrompts: [
      "No real order book, latency, queue position, or informed-flow adverse selection.",
    ],
    sections: defaultSections(),
  },
  {
    slug: "stat-arb",
    number: 2,
    title: "Statistical Arbitrage Research Pipeline",
    shortTitle: "Stat arb",
    pillar: "research",
    status: "complete",
    context:
      "A stat-arb researcher hunts mean-reverting relationships and stress-tests until most candidates are discarded.",
    objective:
      "Build the complete research workflow for a pairs/basket mean-reversion strategy, from screening through honest out-of-sample backtest.",
    inScope: [
      "Universe screening for candidate pairs/baskets",
      "Cointegration testing (Engle–Granger and/or Johansen)",
      "OU spread model with model-derived entry/exit thresholds",
      "Backtest with costs, IS/OOS split, walk-forward evaluation",
    ],
    interactiveParams: [
      "Entry/exit threshold multipliers",
      "Cointegration lookback window",
      "Transaction-cost assumption",
      "In-sample / out-of-sample boundary",
    ],
    deliverables: [
      "Price series and spread with entry/exit bands",
      "Equity curve in-sample vs. out-of-sample",
      "Sharpe, max drawdown, hit rate, turnover",
    ],
    validationStandard:
      "Out-of-sample is the only result that counts — present IS/OOS side by side and discuss the gap honestly.",
    writeupQuestions: [
      "Why cointegration rather than correlation?",
      "Why do most cointegrated pairs that backtest well still fail live?",
      "How did threshold choice trade frequency vs. edge per trade?",
    ],
    limitationsPrompts: [
      "Survivorship bias, cointegration stability OOS, conservative costs.",
    ],
    sections: defaultSections(),
  },
  {
    slug: "optimal-execution",
    number: 3,
    title: "Optimal Execution & Transaction Cost Analysis",
    shortTitle: "Optimal execution",
    pillar: "microstructure",
    status: "not_started",
    context:
      "Large orders must be executed without moving the market — trade too fast (impact) or too slow (timing risk).",
    objective:
      "Implement Almgren–Chriss optimal execution and compare schedules against TWAP/VWAP benchmarks.",
    inScope: [
      "Temporary and permanent market-impact model",
      "Almgren–Chriss trajectory and efficient frontier",
      "TWAP and VWAP benchmark schedules",
    ],
    interactiveParams: [
      "Order size",
      "Execution horizon",
      "Volatility",
      "Risk-aversion coefficient",
      "Market-impact coefficients",
    ],
    deliverables: [
      "Optimal trajectory vs. risk aversion (front-loaded ↔ even)",
      "Cost–risk efficient frontier",
      "Expected cost and variance vs. TWAP/VWAP",
    ],
    validationStandard:
      "Reproduce intuitive limits: γ→0 slow even trade; γ↑ front-load. Quantify improvement over benchmarks.",
    writeupQuestions: [
      "Economic difference between temporary and permanent impact?",
      "Why does higher volatility push faster trading?",
      "When would a trader deviate from Almgren–Chriss?",
    ],
    limitationsPrompts: [
      "Stylized impact model, static vol, no intraday seasonality or live book.",
    ],
    sections: defaultSections(),
  },
  {
    slug: "portfolio-risk",
    number: 4,
    title: "Portfolio Risk Decomposition & Factor Model Dashboard",
    shortTitle: "Portfolio risk",
    pillar: "risk",
    status: "not_started",
    context:
      "Risk teams explain where portfolio risk comes from — factors, positions, and scenario losses.",
    objective:
      "Build a factor risk model and dashboard that decomposes risk and reports VaR/ES by multiple methods.",
    inScope: [
      "Factor model (market, size, value, momentum, sector)",
      "Risk decomposition: factor and marginal position contributions",
      "VaR and ES: historical, parametric, Monte Carlo — side by side",
    ],
    interactiveParams: [
      "Portfolio weights",
      "VaR/ES confidence level",
      "Historical lookback window",
      "Factor set selection",
    ],
    deliverables: [
      "Factor exposures",
      "Risk decomposition by factor and position",
      "Three VaR/ES estimates with visible disagreement",
    ],
    validationStandard:
      "Surface disagreement between VaR methods; explain why each gives its number and when it is least trustworthy.",
    writeupQuestions: [
      "Why can a small weight still be a large risk contributor?",
      "When does parametric VaR understate tail risk?",
      "Why is ES preferred over VaR? Blind spot of historical VaR?",
    ],
    limitationsPrompts: [
      "Estimated unstable exposures; correlation spikes in crisis; lookback cannot see unseen regimes.",
    ],
    sections: defaultSections(),
  },
  {
    slug: "vol-surface",
    number: 5,
    title: "Volatility Surface Construction & Arbitrage Repair",
    shortTitle: "Vol surface",
    pillar: "derivatives",
    status: "not_started",
    context:
      "Options desks need a clean, arbitrage-free implied vol surface for pricing and hedging.",
    objective:
      "Construct an implied vol surface from an option chain, check static arbitrage, and repair violations.",
    inScope: [
      "Implied vol back-out across strikes and maturities",
      "SVI surface fit",
      "Butterfly and calendar arbitrage checks",
      "Repair step producing arbitrage-free surface",
    ],
    interactiveParams: [
      "Maturity slice on display",
      "SVI parameters",
      "Raw vs. fitted toggle",
    ],
    deliverables: [
      "Raw market vols vs. fitted surface",
      "Arbitrage violation flags on raw data",
      "Smile/skew for chosen maturity and full surface",
    ],
    validationStandard:
      "Fitted surface demonstrably free of butterfly and calendar arbitrage; explain treatment of illiquid strikes.",
    writeupQuestions: [
      "What does a butterfly violation imply?",
      "Why is raw vol interpolation unsafe for pricing?",
      "Why does the volatility smile exist?",
    ],
    limitationsPrompts: [
      "Snapshot data vs. continuous live fit; SVI weaknesses in some regimes.",
    ],
    sections: defaultSections(),
  },
  {
    slug: "backtesting-engine",
    number: 6,
    title: "Backtesting Engine With Realistic Frictions",
    shortTitle: "Backtesting engine",
    pillar: "research",
    status: "not_started",
    context:
      "Most impressive backtests are wrong — lookahead, costs, survivorship. The engine’s honesty is the centerpiece.",
    objective:
      "Build the backtesting engine itself and demonstrate failure modes with a simple strategy.",
    inScope: [
      "Point-in-time data with strict no-lookahead",
      "Realistic fill model (slippage, costs)",
      "Controlled demo: same strategy with biases toggled on/off",
    ],
    interactiveParams: [
      "Lookahead bias toggle",
      "Survivorship bias toggle",
      "Zero vs. realistic costs",
      "Strategy parameters",
    ],
    deliverables: [
      "Equity curve and Sharpe with each bias on vs. off",
      "Quantified gap between biased and unbiased results",
    ],
    validationStandard:
      "Each toggle produces a clear, explainable change; flagship result is the size of the bias gap.",
    writeupQuestions: [
      "How does lookahead enter a backtest accidentally?",
      "Why does survivorship bias inflate returns?",
      "Why can strong gross Sharpe be unprofitable net of costs?",
      "What skepticism should apply to any backtest?",
    ],
    limitationsPrompts: [
      "No self-impact at size, regime shifts, or subtle researcher overfitting.",
    ],
    sections: defaultSections(),
  },
];

export function getCaseBySlug(slug: string): CaseStudy | undefined {
  return CASE_STUDIES.find((c) => c.slug === slug);
}

export const PILLAR_LABELS: Record<
  import("@/types/case-study").CasePillar,
  string
> = {
  microstructure: "Microstructure / trading",
  research: "Research discipline",
  risk: "Risk",
  derivatives: "Derivatives / vol",
};

export const STATUS_LABELS: Record<
  import("@/types/case-study").CaseStatus,
  string
> = {
  not_started: "Not started",
  in_progress: "In progress",
  complete: "Complete",
};
