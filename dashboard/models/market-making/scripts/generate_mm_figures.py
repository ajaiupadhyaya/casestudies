#!/usr/bin/env python3
"""Generate publication figures and LaTeX stats snippet for the AS report."""
from __future__ import annotations

import json
import sys
from pathlib import Path

import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np

DASH = Path(__file__).resolve().parents[3]
PY = DASH / "python"
sys.path.insert(0, str(PY))

from market_making.params import SimParams
from market_making.batch import run_batch

ROOT = Path(__file__).resolve().parents[1]
REPORT = ROOT / "report"
FIG = REPORT / "figures"
FIG.mkdir(parents=True, exist_ok=True)

plt.rcParams.update(
    {
        "font.family": "serif",
        "font.size": 10,
        "axes.labelsize": 10,
        "figure.dpi": 150,
        "savefig.bbox": "tight",
    }
)


def main():
    p = SimParams()
    n = 8000
    result = run_batch(p, n)

    as_pnl = np.array(result["asPnL"])
    naive_pnl = np.array(result["naivePnL"])

    fig, ax = plt.subplots(figsize=(6, 3.5))
    lo = min(as_pnl.min(), naive_pnl.min())
    hi = max(as_pnl.max(), naive_pnl.max())
    if lo == hi:
        hi = lo + 1e-6
    bins = np.linspace(lo, hi, 60)
    ax.hist(naive_pnl, bins=bins, alpha=0.45, density=True, label="Naive", color="#78716c")
    ax.hist(as_pnl, bins=bins, alpha=0.55, density=True, label="AS", color="#b45309")
    ax.axvline(np.quantile(naive_pnl, 0.05), color="#78716c", ls="--", lw=1)
    ax.axvline(np.quantile(as_pnl, 0.05), color="#b45309", ls="--", lw=1)
    ax.set_xlabel("Terminal P&L")
    ax.set_ylabel("Density")
    ax.legend(fontsize=8)
    ax.set_title(f"Terminal P&L distribution (N={n})")
    fig.savefig(FIG / "pnl_histogram.pdf")
    plt.close(fig)

    fig, ax = plt.subplots(figsize=(6, 3.5))
    for data, label, color in [
        (naive_pnl, "Naive", "#78716c"),
        (as_pnl, "AS", "#b45309"),
    ]:
        xs = np.sort(data)
        ys = np.arange(1, len(xs) + 1) / len(xs)
        ax.plot(xs, ys, label=label, color=color)
    ax.set_xlabel("Terminal P&L")
    ax.set_ylabel("ECDF")
    ax.legend(fontsize=8)
    fig.savefig(FIG / "pnl_ecdf.pdf")
    plt.close(fig)

    rolling_as = result["rollingQ05As"]
    rolling_nv = result["rollingQ05Naive"]
    fig, ax = plt.subplots(figsize=(6, 3.5))
    x = np.arange(len(rolling_as)) + 200
    ax.plot(x, rolling_as, color="#b45309", label="AS")
    ax.plot(x, rolling_nv, color="#78716c", ls="--", label="Naive")
    ax.set_xlabel("Sessions included")
    ax.set_ylabel("Rolling 5th percentile P&L")
    ax.legend(fontsize=8)
    fig.savefig(FIG / "rolling_q05.pdf")
    plt.close(fig)

    stats = result["as"]
    naive_s = result["naive"]
    boot = result["bootstrap"]
    tex = REPORT / "generated_stats.tex"
    tex.write_text(
        f"""% Auto-generated
\\newcommand{{\\ASMean}}{{{stats['mean']:.4f}}}
\\newcommand{{\\NaiveMean}}{{{naive_s['mean']:.4f}}}
\\newcommand{{\\ASQFive}}{{{stats['q05']:.4f}}}
\\newcommand{{\\NaiveQFive}}{{{naive_s['q05']:.4f}}}
\\newcommand{{\\ASCvar}}{{{stats['cvar05']:.4f}}}
\\newcommand{{\\NaiveCvar}}{{{naive_s['cvar05']:.4f}}}
\\newcommand{{\\ASSortino}}{{{stats['sortino']:.3f}}}
\\newcommand{{\\NaiveSortino}}{{{naive_s['sortino']:.3f}}}
\\newcommand{{\\SortinoWinPct}}{{{boot['asSortinoWinsPct'] * 100:.1f}}}
\\newcommand{{\\NumSessions}}{{{n}}}
"""
    )

    (REPORT / "batch_summary.json").write_text(json.dumps(result, indent=2))
    print("Figures written to", FIG)


if __name__ == "__main__":
    main()
