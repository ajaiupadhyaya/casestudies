# Brief 2 — Statistical Arbitrage Research Pipeline

> **For agentic workers:** Use `superpowers:subagent-driven-development` or `superpowers:executing-plans` task-by-task. Track steps with `- [ ]` checkboxes.

**Goal:** Deliver an end-to-end pairs mean-reversion research workflow—from universe screening through cointegration, OU-based signals, and an honest IS/OOS + walk-forward backtest—inside the existing Next.js dashboard, mirroring Brief 1’s rigor but with a simpler results UI.

**Architecture:** Bundle reproducible daily equity data; implement the research engine in Python (`statsmodels` + `pandas`); expose a single `POST /api/stat-arb/run` that returns ranked candidates, selected-pair diagnostics, backtest paths, and summary stats; render with a dedicated `StatArbCase` client page reusing shared layout/chart primitives from market-making.

**Tech stack:** Next.js 16 App Router, TypeScript (UI + Zod schemas), Python 3.11+ (`pandas`, `numpy`, `scipy`, `statsmodels`), `@visx/*` charts, optional LaTeX report under `models/stat-arb/report/`.

**Lessons from Brief 1:** Calibrate benchmarks honestly; one primary results view with progressive detail; full session/engine parity tests; name limitations explicitly in UI copy.

---

## Spec coverage map

| Brief requirement | Plan phase |
|-------------------|------------|
| Universe + screening | Phase 1–2 |
| Engle–Granger / Johansen | Phase 2 |
| OU spread + model-derived thresholds | Phase 2 |
| Backtest + costs + IS/OOS + walk-forward | Phase 2–3 |
| Interactive params | Phase 3 |
| Price/spread/bands, IS/OOS equity, stats | Phase 3 |
| Validation (OOS-first, honest gap) | Phase 3–4 |
| Write-up + limitations | Phase 4 |
| Reproducibility (seed, bundled data) | Phase 1 |

---

## File structure (target)

```
dashboard/
  data/stat-arb/
    universe.parquet          # date × ticker adj close (documented snapshot)
    manifest.json             # tickers, date range, source note
  python/stat_arb/
    __init__.py
    data.py                   # load universe
    screening.py              # pair enumeration, pre-filter, rank
    cointegration.py          # Engle–Granger (+ optional Johansen)
    spread.py                 # hedge ratio, spread series
    ou.py                     # OU / AR(1) fit, half-life, z-bands
    backtest.py               # positions, costs, equity curve
    walkforward.py            # rolling estimate → OOS trade windows
    metrics.py                # Sharpe, MDD, hit rate, turnover
    pipeline.py               # orchestrates full run from params
    run_batch.py              # CLI --json for API
  python/tests/
    test_ou.py
    test_cointegration.py
    test_backtest_fixtures.py
  lib/stat-arb/
    types.ts
    batch-schema.ts
    writeup-templates.ts
  app/api/stat-arb/run/route.ts
  components/stat-arb/
    StatArbCase.tsx
    CaseHero.tsx
    ParameterControls.tsx
    ScreeningFunnel.tsx
    SpreadChart.tsx
    EquityCurveChart.tsx
    ResultsSummary.tsx
    ValidationPanel.tsx
    DynamicWriteup.tsx
  models/stat-arb/
    README.md
    report/                     # optional PDF (phase 5)
```

---

## Phase 0 — Decisions (30 min, human/agent)

- [x] **Data:** **Option C — mixed universe** (24 tickers: 10 sector ETFs + 8 banks + 6 energy). Frozen `universe.parquet` + `manifest.json`; regenerate via `npm run data:stat-arb`. Survivorship bias documented in manifest.
- [ ] **Default pair UX:** Auto-select **top-ranked cointegrated pair** from screen; allow dropdown to switch among top 10. Shows “killing candidates” narrative.
- [ ] **Cointegration:** **Engle–Granger** required for v1; Johansen stub or footnote for baskets (YAGNI unless time).
- [ ] **Thresholds:** OU half-life → entry at `±k_entry · σ_ε` on spread z-score; exit at `±k_exit` (hysteresis). Defaults: `k_entry=2`, `k_exit=0.5`.
- [ ] **IS/OOS:** Default split = 70% IS / 30% OOS by calendar; walk-forward = 252d estimate / 63d trade, rolled.
- [ ] **Costs:** Default 10 bps round-trip per unit change in position (document as conservative-ish, not institutional).

---

## Phase 1 — Data layer (≈2–3 hours)

### Task 1.1: Manifest + loader

**Files:**
- Create: `dashboard/data/stat-arb/manifest.json`
- Create: `dashboard/python/stat_arb/data.py`
- Create: `dashboard/scripts/fetch_stat_arb_data.py`

- [ ] **Step 1:** Define manifest schema: `tickers[]`, `start`, `end`, `source`, `generatedAt`.
- [ ] **Step 2:** Implement `load_universe() -> pd.DataFrame` (index=date, columns=tickers, float adj close).
- [ ] **Step 3:** Fetch script writes parquet; run once and commit parquet (or document “run script before dev” if file too large—prefer commit for reproducibility).

**Test:** `pytest python/tests/test_data.py -v` — shape, no NaNs in core window, monotonic dates.

### Task 1.2: Python package scaffold

**Files:**
- Create: `dashboard/python/stat_arb/__init__.py`
- Modify: `dashboard/python/requirements.txt` — add `pandas`, `statsmodels`, `pyarrow`

- [ ] Extend `scripts/setup-python.sh` / README with stat-arb deps.
- [ ] Optional: `.venv-mm` rename to `.venv-quant` later; for now reuse same venv.

---

## Phase 2 — Research engine (≈8–12 hours)

### Task 2.1: Pair screening

**Files:** `dashboard/python/stat_arb/screening.py`

- [ ] Enumerate unique pairs from universe (n≤25 → ≤300 pairs).
- [ ] Pre-filter: Pearson correlation on **log returns** over `lookback` ≥ 0.5 (configurable).
- [ ] Return list `{tickerA, tickerB, corr, egPvalue, hedgeRatio, halfLife, adfStat}` sorted by eg p-value then half-life.

### Task 2.2: Engle–Granger cointegration

**Files:** `dashboard/python/stat_arb/cointegration.py`

- [ ] Regress `log(P_A) ~ log(P_B)` on IS window only → residuals `ε`.
- [ ] `statsmodels.tsa.stattools.coint` or manual ADF on residuals; store p-value, hedge ratio β.
- [ ] **Test:** Synthetic cointegrated series (seeded) → p < 0.05; random walk pair → p > 0.10.

### Task 2.3: Spread + OU model

**Files:** `dashboard/python/stat_arb/spread.py`, `dashboard/python/stat_arb/ou.py`

- [ ] Spread: `s_t = log(P_A) - β · log(P_B)`.
- [ ] Fit AR(1) on `Δs_t` or discrete OU: estimate `κ`, `μ`, `σ_ε`; half-life `ln(2)/κ`.
- [ ] Z-score: `(s_t - μ) / σ_ε` using **IS-only** μ, σ.
- [ ] Entry/exit: long spread when `z < -k_entry`, short when `z > k_entry`; flat when `|z| < k_exit` (hysteresis).
- [ ] **Test:** Mean-reverting synthetic OU path → positive hit rate in-sample sanity check.

### Task 2.4: Backtest + costs

**Files:** `dashboard/python/stat_arb/backtest.py`, `dashboard/python/stat_arb/metrics.py`

- [ ] Position ∈ {-1, 0, 1} on spread; P&L = position_{t-1} · Δs_t − cost · |Δposition|.
- [ ] Equity curve cumulative; daily returns for Sharpe (annualize √252).
- [ ] Metrics: Sharpe, max drawdown, hit rate (% winning trades), turnover (sum |Δpos| / days).
- [ ] Split metrics: `inSample` vs `outOfSample` vs `walkForward` (OOS only for headline validation).

### Task 2.5: Walk-forward evaluation

**Files:** `dashboard/python/stat_arb/walkforward.py`

- [ ] Rolling: estimate (β, OU, thresholds) on `[t - W, t)`; trade `[t, t + H)` with frozen params.
- [ ] Concatenate OOS segments → single walk-forward equity curve.
- [ ] **Critical:** No peeking—each window’s μ, σ, β use only past data.

### Task 2.6: Pipeline orchestrator + CLI

**Files:** `dashboard/python/stat_arb/pipeline.py`, `dashboard/python/stat_arb/run_batch.py`

```python
# pipeline.run(params) -> dict JSON-serializable
{
  "params": {...},
  "screening": [...],           # top N pairs
  "selected": { "tickerA", "tickerB", ... },
  "series": {
    "dates": [...],
    "priceA": [...], "priceB": [...],
    "spread": [...], "zscore": [...],
    "entryUpper": ..., "entryLower": ..., "exitUpper": ..., "exitLower": ...
  },
  "backtest": {
    "inSample": { "equity": [...], "metrics": {...} },
    "outOfSample": { "equity": [...], "metrics": {...} },
    "walkForward": { "equity": [...], "metrics": {...} }
  },
  "validationNarrative": "...",
  "seed": 42
}
```

- [ ] CLI: `python -m stat_arb.run_batch --json --params '{...}'`
- [ ] **Test:** Golden fixture on one pair — snapshot metrics hash or tolerance bounds committed in `python/tests/fixtures/stat_arb_golden.json`.

---

## Phase 3 — API + dashboard UI (≈8–10 hours)

### Task 3.1: API route

**Files:**
- Create: `dashboard/app/api/stat-arb/run/route.ts`
- Create: `dashboard/lib/stat-arb/batch-schema.ts`

- [ ] Zod schema: `lookback`, `kEntry`, `kExit`, `costBps`, `isFraction` (0–1), `walkEstimateDays`, `walkTradeDays`, `seed`, optional `pair: [A,B]`.
- [ ] Spawn Python like MM batch; TS fallback **not required** for v1 (stats in Python only)—return 503 with setup hint if Python missing.

### Task 3.2: StatArbCase page

**Files:**
- Create: `dashboard/components/stat-arb/StatArbCase.tsx` (+ subcomponents)
- Modify: `dashboard/app/cases/[slug]/page.tsx` — `slug === "stat-arb"` → `<StatArbCase />`
- Modify: `dashboard/lib/cases.ts` — `status: "in_progress"` → `"complete"` when done

**UI principles (simpler than Brief 1):**

| Section | Content |
|---------|---------|
| Hero | Selected pair, **OOS Sharpe** vs IS Sharpe, split date |
| Methodology | Pipeline diagram: Universe → Screen → Coint → OU → Backtest |
| Parameters | Sliders: k_entry, k_exit, lookback, cost bps, IS fraction |
| Results (primary) | **One** spread chart (prices optional toggle) + **one** dual equity chart (IS gray, OOS copper, WF dashed) |
| Screening | Compact table or funnel: “190 pairs → 12 pass coint → #1 selected” |
| Validation | 3 tiles: IS Sharpe, OOS Sharpe, gap % + honest narrative |
| Write-up / limitations | Template + inject live OOS metrics |

- [ ] Reuse `SectionCard`, `SectionNav`, `ChartFrame`, `LineChart` patterns from market-making.
- [ ] `useStatArbRun()` hook + sessionStorage cache (mirror `use-batch.ts`).

### Task 3.3: Pair selector

- [ ] Dropdown of top 10 screened pairs; changing pair re-runs pipeline (debounced).

---

## Phase 4 — Validation, write-up, docs (≈3–4 hours)

### Task 4.1: Validation narrative generator

**Files:** `dashboard/python/stat_arb/metrics.py` (or `validation.py`)

- [ ] Auto text: “IS Sharpe X vs OOS Sharpe Y (Δ = …). Walk-forward OOS is the headline. A degraded OOS is expected if…”
- [ ] Flag **overfitting warning** if OOS Sharpe > IS Sharpe by > 0.5 (unusual, worth noting).

### Task 4.2: Write-up templates

**Files:** `dashboard/lib/stat-arb/writeup-templates.ts`

- [ ] Q1: Cointegration vs correlation (stationary spread vs co-moving non-stationary).
- [ ] Q2: Failure modes — decay, regime change, costs, crowding.
- [ ] Q3: Threshold tradeoff — inject `hitRate`, `turnover` from last run.
- [ ] Limitations: survivorship, static universe, cost model, no corporate actions model.

### Task 4.3: README + case metadata

**Files:** `dashboard/models/stat-arb/README.md`, update `dashboard/README.md`

- [ ] How to run: `npm run setup:python`, `npm run dev`, open `/cases/stat-arb`.
- [ ] Data provenance and regeneration script.

---

## Phase 5 — Optional polish (defer if time-boxed)

- [ ] LaTeX report `models/stat-arb/report/stat_arb.tex` (IS/OOS table + spread figure) like market-making.
- [ ] Johansen for 3-asset basket demo.
- [ ] `npm run test:stat-arb` script in package.json.

---

## Testing strategy

| Layer | What |
|-------|------|
| Unit | OU fit, EG on synthetic data, cost application, position hysteresis |
| Integration | Full pipeline golden JSON (fixed seed + fixed pair) |
| Manual | Change IS fraction → OOS metrics move; tighten k_entry → turnover rises |
| Honesty | Document expected IS > OOS; do not tune params to erase gap |

---

## Suggested implementation order (milestones)

```mermaid
flowchart LR
  M1[Data + loader] --> M2[Screen + EG]
  M2 --> M3[OU + backtest]
  M3 --> M4[Walk-forward]
  M4 --> M5[API]
  M5 --> M6[UI shell]
  M6 --> M7[Charts + validation]
  M7 --> M8[Write-up + README]
```

| Milestone | Done when |
|-----------|-----------|
| M1 | Parquet loads; tests green |
| M2 | Top pairs list with p-values |
| M3 | IS/OOS equity + metrics for one pair |
| M4 | Walk-forward curve appended |
| M5 | `curl POST /api/stat-arb/run` returns JSON |
| M6 | `/cases/stat-arb` renders hero + params |
| M7 | Spread + equity charts; validation copy |
| M8 | Case status complete; limitations visible |

**Rough total:** 20–28 hours focused work (1–2 weeks part-time).

---

## Risks and mitigations

| Risk | Mitigation |
|------|------------|
| No cointegrated pairs in universe | Seed universe with sector ETFs; widen lookback; show “no survivors” honestly |
| OOS Sharpe undefined (no trades) | Show “insufficient OOS trades” badge; lower k_entry in copy |
| Large parquet in git | Cap 20 tickers × 5y daily (~small); or Git LFS |
| Python-only engine | Acceptable for Brief 2; document requirement |
| Overfitting temptation | Validation panel **celebrates honest gap**; never auto-tune to close it |

---

## Out of scope (v1)

- Intraday data, live feeds, short borrow, factor neutralization
- Full point-in-time survivorship-free universe
- Multi-basket Johansen portfolio
- ML pair selection

---

## Execution handoff

**Plan saved to:** `docs/superpowers/plans/2026-05-23-stat-arb-pipeline.md`

**Next step options:**

1. **Subagent-driven** — implement milestone-by-milestone with review between M2–M4.
2. **Inline** — start Phase 1 (data fetch + loader) in this session.

**Recommended start:** Task 1.1 (manifest + `fetch_stat_arb_data.py` + parquet) so all downstream work has real prices.
