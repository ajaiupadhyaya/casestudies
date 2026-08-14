# Brief 2 — Statistical Arbitrage Research Pipeline

## Universe (option C: mixed)

| Group | Tickers | Role |
|-------|---------|------|
| **Sector ETFs** | XLF, KRE, XLE, XOP, GLD, SLV, SPY, IVV, IBB, XLV | Liquid, pair-friendly benchmarks |
| **Banks** | JPM, BAC, WFC, C, USB, GS, MS, PNC | Single-sector mean-reversion candidates |
| **Energy** | XOM, CVX, COP, OXY, EOG, SLB | Second sector cluster |

**24 tickers** → 276 unique pairs for cointegration screening.

## Data

Bundled daily **adjusted close** in `dashboard/data/stat-arb/universe.parquet`.

Regenerate (requires network):

```bash
cd dashboard
pip install yfinance pandas pyarrow
python scripts/fetch_stat_arb_data.py
```

Metadata: `data/stat-arb/manifest.json` (source date, row count, survivorship note).

## Python package

```bash
cd dashboard/python
PYTHONPATH=. python -c "from stat_arb.data import load_universe; print(load_universe().shape)"
```

Tests:

```bash
cd dashboard
.venv-mm/bin/pip install -r python/requirements.txt
PYTHONPATH=python .venv-mm/bin/pytest python/tests/test_stat_arb_data.py -q
```

## Status

- [x] Phase 1 — data layer
- [x] Phase 2 — screening, cointegration, OU, backtest, walk-forward
- [x] Phase 3 — API + dashboard UI (`/cases/stat-arb`)

```bash
npm run dev
# open http://localhost:3000/cases/stat-arb
npm run pipeline:stat-arb   # CLI smoke test
```

See `docs/superpowers/plans/2026-05-23-stat-arb-pipeline.md`.
