"""Load bundled stat-arb price universe."""
from __future__ import annotations

import json
from pathlib import Path
from typing import Any

import pandas as pd

_DASHBOARD_ROOT = Path(__file__).resolve().parents[2]
_DATA_DIR = _DASHBOARD_ROOT / "data" / "stat-arb"


def data_dir() -> Path:
    return _DATA_DIR


def manifest_path() -> Path:
    return _DATA_DIR / "manifest.json"


def parquet_path() -> Path:
    return _DATA_DIR / "universe.parquet"


def load_manifest() -> dict[str, Any]:
    path = manifest_path()
    if not path.exists():
        raise FileNotFoundError(
            f"Missing {path}. Run: python scripts/fetch_stat_arb_data.py"
        )
    return json.loads(path.read_text())


def load_universe(
    *,
    start: str | None = None,
    end: str | None = None,
    tickers: list[str] | None = None,
) -> pd.DataFrame:
    """
    Daily adjusted close prices.

    Returns DataFrame indexed by date (DatetimeIndex), columns = tickers.
    """
    pq = parquet_path()
    if not pq.exists():
        raise FileNotFoundError(
            f"Missing {pq}. Run from dashboard/: python scripts/fetch_stat_arb_data.py"
        )

    df = pd.read_parquet(pq)
    if not isinstance(df.index, pd.DatetimeIndex):
        df.index = pd.to_datetime(df.index)

    if tickers is not None:
        missing = set(tickers) - set(df.columns)
        if missing:
            raise ValueError(f"Tickers not in universe: {sorted(missing)}")
        df = df[list(tickers)]

    if start is not None:
        df = df.loc[pd.Timestamp(start) :]
    if end is not None:
        df = df.loc[: pd.Timestamp(end)]

    if df.empty:
        raise ValueError("Universe slice is empty after date/ticker filters")

    return df.sort_index()


def list_groups() -> dict[str, list[str]]:
    """Ticker lists by manifest group (etf_sector, banks, energy)."""
    manifest = load_manifest()
    groups = manifest.get("groups", {})
    return {
        key: list(info["tickers"])
        for key, info in groups.items()
        if isinstance(info, dict) and "tickers" in info
    }
