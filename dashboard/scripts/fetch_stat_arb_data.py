#!/usr/bin/env python3
"""Download daily adjusted close for the stat-arb universe and write universe.parquet."""
from __future__ import annotations

import json
import sys
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DATA_DIR = ROOT / "data" / "stat-arb"
MANIFEST_PATH = DATA_DIR / "manifest.json"
PARQUET_PATH = DATA_DIR / "universe.parquet"


def main() -> int:
    try:
        import pyarrow  # noqa: F401
        import yfinance as yf
        import pandas as pd
    except ImportError as e:
        print(
            f"Missing dependency ({e.name}): run `npm run setup:python` first.\n"
            "The fetch script must use .venv-mm (see npm run data:stat-arb), not system python3.",
            file=sys.stderr,
        )
        return 1

    manifest = json.loads(MANIFEST_PATH.read_text())
    tickers: list[str] = manifest["tickers"]
    start = manifest.get("start", "2019-01-02")

    print(f"Fetching {len(tickers)} tickers from {start} …")
    raw = yf.download(
        tickers,
        start=start,
        auto_adjust=True,
        progress=False,
        threads=True,
    )

    if raw.empty:
        print("No data returned.", file=sys.stderr)
        return 1

    # yfinance multi-ticker: 'Close' column is MultiIndex or flat
    if isinstance(raw.columns, pd.MultiIndex):
        prices = raw["Close"].copy()
    else:
        prices = raw[["Close"]].copy()
        prices.columns = [tickers[0]]

    prices = prices.dropna(how="all").sort_index()
    prices.index = pd.to_datetime(prices.index).tz_localize(None)
    prices.columns = [str(c).upper() for c in prices.columns]

    missing = sorted(set(tickers) - set(prices.columns))
    if missing:
        print(f"Warning: no data for {missing}", file=sys.stderr)

    present = [t for t in tickers if t in prices.columns]
    prices = prices[present]

    # Drop rows with too many NaNs (>30% missing)
    thresh = max(1, int(0.7 * len(present)))
    prices = prices.dropna(thresh=thresh)

    prices = prices.ffill().bfill()

    DATA_DIR.mkdir(parents=True, exist_ok=True)
    prices.to_parquet(PARQUET_PATH, index=True)

    manifest["generatedAt"] = datetime.now(timezone.utc).isoformat()
    manifest["end"] = prices.index.max().strftime("%Y-%m-%d")
    manifest["start"] = prices.index.min().strftime("%Y-%m-%d")
    manifest["rowCount"] = int(len(prices))
    manifest["tickers"] = present
    MANIFEST_PATH.write_text(json.dumps(manifest, indent=2) + "\n")

    print(f"Wrote {PARQUET_PATH} ({len(prices)} rows × {len(present)} tickers)")
    print(f"Range: {manifest['start']} → {manifest['end']}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
