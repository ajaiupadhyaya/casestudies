#!/usr/bin/env bash
# One-time setup for Python Monte Carlo (NumPy/SciPy)
set -euo pipefail
cd "$(dirname "$0")/.."
python3 -m venv .venv-mm
.venv-mm/bin/pip install -r python/requirements.txt
echo "Done. Restart \`npm run dev\` — Python API routes use .venv-mm/bin/python."
echo "Fetch stat-arb data: npm run data:stat-arb"
