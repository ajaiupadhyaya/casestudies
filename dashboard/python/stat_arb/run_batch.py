#!/usr/bin/env python3
"""Stat-arb pipeline CLI — JSON stdout for API."""
from __future__ import annotations

import argparse
import json
import sys

from .params import PipelineParams
from .pipeline import run_pipeline


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--json", action="store_true")
    parser.add_argument("--params", type=str, default="{}")
    args = parser.parse_args()

    params = PipelineParams.from_dict(json.loads(args.params) if args.params else {})
    result = run_pipeline(params)
    print(json.dumps(result))
    return 0


if __name__ == "__main__":
    sys.exit(main())
