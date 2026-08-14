#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
DASH="$(cd "$ROOT/../.." && pwd)"
PY="$DASH/.venv-mm/bin/python"
REPORT="$ROOT/report"
PUBLIC="$DASH/public/reports"

echo "Generating figures..."
cd "$DASH"
PYTHONPATH="$DASH/python" "$PY" "$ROOT/scripts/generate_mm_figures.py"

if ! command -v latexmk &>/dev/null; then
  echo "latexmk not found — figures and generated_stats.tex are ready."
  echo "Install MacTeX/TeX Live, then: cd $REPORT && latexmk -pdf market_making.tex"
  exit 0
fi

echo "Compiling PDF..."
cd "$REPORT"
latexmk -pdf -interaction=nonstopmode market_making.tex

mkdir -p "$PUBLIC"
cp -f market_making.pdf "$PUBLIC/market_making.pdf"
echo "PDF copied to public/reports/market_making.pdf"
