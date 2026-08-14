# Quant Portfolio — Project Briefs

These are project mandates, written the way a desk lead or research manager would hand you work. Each brief tells you the objective, the deliverable, the methods in scope, the validation standard it will be held to, and the questions your write-up must answer. It does **not** tell you how to write the code, structure your modules, or which exact library calls to make — those decisions are yours, and the quality of those decisions is part of what the portfolio demonstrates.

Build three or four of these with real depth. A smaller set done rigorously beats a larger set done shallowly. A well-rounded selection covers three pillars these firms hire for: **microstructure / trading** (Brief 1, Brief 3), **research discipline** (Brief 2, Brief 6), and **risk** (Brief 4).

Every project must include a *visible* section on its own limitations — what is unrealistic in your version and what would change in production. This is not a disclaimer; it is a deliverable. Naming the gap between a clean simulation and a real desk is what makes the work credible to people who do this for a living.

---

## Brief 1 — Market-Making Inventory & Quoting Simulator

**Context.** An electronic market maker posts two-sided quotes and earns the spread, but every fill changes its inventory. Holding unwanted inventory is risk; quoting too wide forfeits flow; quoting too tight invites adverse selection. Market making is fundamentally an inventory-control problem under uncertainty, not a directional bet.

**Objective.** Build an interactive simulation of a single-asset market maker that quotes optimally as a function of its current inventory and time horizon.

**In scope.**
- A simulated price process and an order-flow model — order arrivals as a function of quote distance from mid (the further your quote, the lower the fill probability).
- The Avellaneda–Stoikov optimal market-making model: a reservation price that skews away from mid as inventory grows, and an optimal bid/ask spread driven by risk aversion, volatility, order-arrival intensity, and time remaining.
- A naive benchmark: a fixed symmetric spread around mid, inventory-blind.
- A simulation loop that runs many independent sessions to produce a P&L *distribution*, not a single path.

**Interactive parameters the user can tune.** Risk-aversion coefficient; volatility; order-arrival intensity; time horizon; inventory limits.

**What the user should be able to see.** Quotes skewing in real time as inventory builds. The inventory path over a session. The terminal P&L distribution for the optimal strategy versus the naive one — mean, variance, and tails, side by side.

**Validation standard.** You must demonstrate, not assert, that inventory-aware quoting produces a better risk-adjusted P&L than the naive strategy. "Better" means the full distribution — show that the naive strategy's mean may look fine while its tails are materially worse. Run enough sessions that your distributional claims are stable.

**Your write-up must answer.** Why does the reservation price skew with inventory — what is it pricing in? What happens to the optimal spread as the session-end approaches, and why? Where does the Avellaneda–Stoikov framework's assumption set break against a real market (e.g. constant arrival intensity, no informed traders, no discrete tick size)?

**Honest-limitations section must address.** You have no real order book, no latency, no queue position, and no adverse-selection model of informed flow. State what each of those omissions would change.

---

## Brief 2 — Statistical Arbitrage Research Pipeline

**Context.** A stat-arb researcher hunts for mean-reverting relationships between assets, then stress-tests them until most are discarded. The job is mostly *killing* candidate signals — the rare survivor is the product.

**Objective.** Build the complete research workflow for a pairs / basket mean-reversion strategy, from candidate discovery through an honest out-of-sample backtest.

**In scope.**
- A universe of equities and a screening step for candidate pairs or baskets.
- Cointegration testing — Engle–Granger and/or Johansen — to identify statistically linked pairs.
- Spread construction and a mean-reversion model for the spread (an Ornstein–Uhlenbeck process is the natural choice), with entry/exit thresholds derived from the model rather than guessed.
- A backtest with realistic transaction costs, a strict in-sample / out-of-sample split, and walk-forward evaluation.

**Interactive parameters the user can tune.** Entry/exit threshold multipliers; lookback window for cointegration estimation; transaction-cost assumption; the in-sample/out-of-sample boundary.

**What the user should be able to see.** A candidate pair's price series and the constructed spread with entry/exit bands. The equity curve in-sample versus out-of-sample. Summary statistics — Sharpe, max drawdown, hit rate, turnover.

**Validation standard.** The out-of-sample result is the only result that counts. You must show in-sample and out-of-sample side by side and discuss the gap. A strategy that looks excellent in-sample and mediocre out-of-sample is the *expected* outcome — present it honestly rather than tuning until the gap disappears (tuning to close that gap is itself the overfitting failure mode).

**Your write-up must answer.** Why is cointegration the right statistical property to test for here, rather than correlation? Why do most cointegrated pairs that backtest well still fail live — name the mechanisms (relationship decay, regime change, costs, crowding). How did your threshold choice trade off frequency of trades against edge per trade?

**Honest-limitations section must address.** Survivorship bias in your universe, the stability of cointegration relationships out of sample, and whether your cost model is conservative enough.

---

## Brief 3 — Optimal Execution & Transaction Cost Analysis

**Context.** A portfolio manager decides to buy 500,000 shares. Someone must execute that order without moving the market against themselves. Trade too fast and you pay market impact; trade too slow and you carry timing risk while the price drifts. Optimal execution is the formal trade-off between the two.

**Objective.** Implement the Almgren–Chriss optimal execution framework and build a tool that produces and compares execution schedules.

**In scope.**
- A market-impact model with both a temporary component (the cost of trading now) and a permanent component (the lasting price move your trading causes).
- The Almgren–Chriss solution: the execution trajectory that minimizes a combination of expected cost and execution-risk variance, traced out as an efficient frontier across risk-aversion levels.
- Standard benchmarks for comparison: TWAP (time-weighted) and VWAP (volume-weighted) schedules.

**Interactive parameters the user can tune.** Order size; execution horizon; volatility; risk-aversion coefficient; market-impact coefficients.

**What the user should be able to see.** The optimal execution trajectory — shares traded per interval — and how it changes from front-loaded to evenly spread as risk aversion changes. The cost-versus-risk efficient frontier. The optimal schedule's expected cost and variance against TWAP and VWAP.

**Validation standard.** Show that the framework reduces to intuitive endpoints: as risk aversion goes to zero the schedule approaches a slow, even trade; as it rises the schedule front-loads. If your implementation does not reproduce those limits, it is wrong. Quantify the cost/risk improvement over the naive benchmarks.

**Your write-up must answer.** What is the economic difference between temporary and permanent market impact, and why does only one of them depend on your trading *rate*? Why does higher volatility push the optimal schedule to trade faster? In what real situations would a trader deliberately deviate from the Almgren–Chriss schedule?

**Honest-limitations section must address.** Your impact model is a stylized assumption, not calibrated to real fills; the framework assumes a static volatility and no intraday volume seasonality; real execution interacts with a live order book you are not modeling.

---

## Brief 4 — Portfolio Risk Decomposition & Factor Model Dashboard

**Context.** A risk team's daily job is to explain *where* a portfolio's risk comes from — not just its total magnitude, but which factors and which positions drive it, and how much would be lost in a bad scenario.

**Objective.** Build a factor risk model and a dashboard that decomposes a portfolio's risk and reports loss estimates by multiple methods.

**In scope.**
- A factor model — market, size, value, momentum, and/or sector factors — and estimation of each position's factor exposures.
- Risk decomposition: total portfolio risk attributed to factor contributions, plus the marginal contribution to risk of each individual position.
- Value-at-Risk and Expected Shortfall computed three ways — historical, parametric (variance–covariance), and Monte Carlo — presented side by side.

**Interactive parameters the user can tune.** Portfolio weights; the confidence level for VaR/ES; the historical lookback window; the set of factors included.

**What the user should be able to see.** The portfolio's factor exposures. A risk decomposition showing each factor's and each position's contribution. The three VaR/ES estimates side by side, with the divergence between them made obvious.

**Validation standard.** The three VaR methods will disagree, and the disagreement is the point — your tool must surface it rather than hide it. You must explain *why* each method gives the number it does and in which market conditions each is least trustworthy.

**Your write-up must answer.** Why can a position with a small portfolio weight still be a large contributor to risk? When does parametric VaR understate tail risk, and why? Why is Expected Shortfall considered a better risk measure than VaR, and what does it capture that VaR misses? What is the blind spot of historical VaR?

**Honest-limitations section must address.** Factor exposures are estimated and unstable; correlations rise in a crisis precisely when diversification is relied upon; a lookback window cannot see a regime it does not contain.

---

## Brief 5 — Volatility Surface Construction & Arbitrage Repair

**Context.** An options desk depends on a clean, arbitrage-free implied volatility surface — it is the input to nearly every pricing and hedging decision. Raw market vols are noisy and frequently contain small static-arbitrage violations that must be detected and repaired.

**Objective.** Take an option chain, construct an implied volatility surface, check it for static arbitrage, and repair the violations.

**In scope.**
- Implied volatility back-out from option prices across strikes and maturities.
- A surface fit — the SVI (Stochastic Volatility Inspired) parameterization is the industry-realistic choice.
- Static-arbitrage checks: butterfly arbitrage (across strikes) and calendar-spread arbitrage (across maturities).
- A repair step that produces a fitted surface free of those violations.

**Interactive parameters the user can tune.** The maturity slice on display; SVI parameters (to let the user see how the shape responds); the raw-versus-fitted toggle.

**What the user should be able to see.** Raw market implied vols plotted against the fitted surface. A clear flag of any arbitrage violations in the raw data. The volatility smile/skew for a chosen maturity, and the full surface.

**Validation standard.** Your fitted surface must be demonstrably free of butterfly and calendar arbitrage — show the check passing. The fit must stay close to liquid, reliable quotes; explain how you weight or treat illiquid strikes.

**Your write-up must answer.** What does a butterfly-arbitrage violation imply — what impossible thing would it let someone do? Why is a raw interpolation of market vols generally unsafe to price against? Why does the volatility smile exist at all — what does it say about the market's deviation from Black–Scholes assumptions?

**Honest-limitations section must address.** Real desks fit surfaces continuously against live quotes; your data is a snapshot; SVI is one parameterization among several and has known weaknesses in certain regimes.

---

## Brief 6 — Backtesting Engine With Realistic Frictions

**Context.** Before any strategy can be trusted, the researcher needs a backtester that does not lie to them. Most impressive-looking backtests are wrong — they leak future information, ignore costs, or test on a universe that quietly excludes everything that failed. The hardest part of quant research is not fooling yourself.

**Objective.** Build the backtesting *engine itself*, and make the engine's honesty the centerpiece — the deliverable is a demonstration of the failure modes, not another strategy.

**In scope.**
- Point-in-time data handling with strict no-lookahead guarantees.
- A realistic fill model — execution prices, slippage, and transaction costs.
- A controlled demonstration: run one simple strategy multiple times, toggling a specific bias on and off each run.

**Interactive parameters the user can tune.** Toggles for lookahead bias, survivorship bias, and zero-vs-realistic cost assumptions; the strategy's own parameters.

**What the user should be able to see.** The same strategy's equity curve and Sharpe ratio with each bias switched on versus off — the inflated "great" result collapsing toward the honest one as each bias is removed.

**Validation standard.** Each toggle must produce a clear, explainable change in the results. The flagship result of this project is the *size* of the gap between the biased and unbiased backtest — quantify it.

**Your write-up must answer.** How exactly does lookahead bias enter a backtest, and why is it so easy to introduce by accident? Why does survivorship bias inflate returns, and where does the excluded data live? Why can a strategy with a strong gross Sharpe be unprofitable after realistic costs? What does this project imply about how skeptically a quant should treat *any* backtest, including their own?

**Honest-limitations section must address.** Even a careful backtester cannot capture market impact from your own trading at size, regime shifts beyond the sample, or the subtle overfitting that comes from the researcher having seen the test data before.

---

## Cross-Cutting Standards

These apply to every project, regardless of which you choose.

**Methodology must be visible.** A reader who does this for a living has seen a hundred portfolio optimizers. What they have rarely seen is one where the author clearly flags that the optimizer overfits to noisy expected-return estimates. Make your assumptions, your validation, and your reasoning legible — the dashboard's job is to show how you *think*, not just that your code runs.

**Honest results beat flattering ones.** If a model barely beats its baseline, say so and explain why that is the expected outcome. A realistic Sharpe ratio with an honest backtest is more impressive to this audience than an implausible one, because they will immediately recognize the implausible one as a bug.

**State what is unrealistic.** Every project gets its limitations section. You do not have proprietary data, production latency, or real order books. Framing the work as a rigorous research replication — and naming precisely where it departs from a real desk — is what makes it credible rather than naive.

**Reproducibility.** Seed your randomness. The same parameters should produce the same result every time, so a reader can trust what they see and you can defend it.
