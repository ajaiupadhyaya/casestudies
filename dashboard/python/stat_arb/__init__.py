"""Statistical arbitrage research pipeline (Brief 2)."""

from .data import load_manifest, load_universe
from .pipeline import run_pipeline
from .params import PipelineParams

__all__ = ["load_manifest", "load_universe", "run_pipeline", "PipelineParams"]
