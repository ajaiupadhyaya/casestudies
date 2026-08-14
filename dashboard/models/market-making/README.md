# Brief 1 — Market-Making Simulator

## Layout

| Path | Role |
|------|------|
| `../../lib/market-making/sim/` | TypeScript engine (live UI + TS batch fallback) |
| `../../python/market_making/` | Python Monte Carlo (authoritative batch) |
| `report/` | LaTeX report + generated figures |
| `scripts/` | Figure generation & PDF build |

## Python setup

```bash
cd dashboard
python3 -m venv .venv-mm
.venv-mm/bin/pip install -r python/requirements.txt matplotlib pytest
export MM_PYTHON="$(pwd)/.venv-mm/bin/python"
export MM_PYTHON_CWD="$(pwd)/python"
```

## Commands (from `dashboard/`)

```bash
npm run dev
npm run sim:batch
npm run test:parity
npm run report:mm
```

PDF output: `public/reports/market_making.pdf`

## API

`POST /api/market-making/batch` — uses `MM_PYTHON` when set, else `python3`, else TypeScript fallback.
