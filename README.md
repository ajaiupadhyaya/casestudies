# Quant portfolio — case studies

Desk-style project briefs: [`quant_portfolio_briefs.md`](./quant_portfolio_briefs.md).

## Dashboard

```bash
cd dashboard
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). **Brief 1** (market making) is fully implemented at `/cases/market-making`.

### Brief 1 — Python Monte Carlo (optional)

```bash
cd dashboard
python3 -m venv .venv-mm
.venv-mm/bin/pip install -r python/requirements.txt
export MM_PYTHON="$(pwd)/.venv-mm/bin/python"
export MM_PYTHON_CWD="$(pwd)/python"
npm run report:mm   # PDF + figures
```
