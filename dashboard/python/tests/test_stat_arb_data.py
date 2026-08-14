"""Tests for stat-arb bundled universe."""
from pathlib import Path

import pandas as pd
import pytest

ROOT = Path(__file__).resolve().parents[2]
PARQUET = ROOT / "data" / "stat-arb" / "universe.parquet"


@pytest.fixture(scope="module")
def universe():
    if not PARQUET.exists():
        pytest.skip("universe.parquet not built — run scripts/fetch_stat_arb_data.py")
    from stat_arb.data import load_manifest, load_universe

    return load_universe(), load_manifest()


def test_parquet_shape(universe):
    df, manifest = universe
    assert len(df) >= 500
    assert len(df.columns) >= 20
    assert manifest["rowCount"] == len(df)


def test_no_nans_in_core_window(universe):
    df, _ = universe
    tail = df.iloc[-252:]
    assert not tail.isna().any().any()


def test_monotonic_dates(universe):
    df, _ = universe
    assert df.index.is_monotonic_increasing


def test_manifest_groups_cover_tickers(universe):
    _, manifest = universe
    from stat_arb.data import list_groups

    grouped = {t for ts in list_groups().values() for t in ts}
    for t in manifest["tickers"]:
        assert t in grouped


def test_mixed_universe_has_etfs_and_stocks(universe):
    _, manifest = universe
    etfs = set(manifest["groups"]["etf_sector"]["tickers"])
    banks = set(manifest["groups"]["banks"]["tickers"])
    cols = set(manifest["tickers"])
    assert etfs & cols
    assert banks & cols
    assert len(etfs & banks) == 0
