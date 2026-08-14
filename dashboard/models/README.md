# Models

One directory per case study slug. Suggested layout per case:

```
models/<slug>/
  __init__.py          # or index.ts — public API
  simulate.ts          # core logic
  params.ts            # typed parameter defaults
  README.md            # assumptions, seeds, how to run
```

Slugs match routes:

- `market-making`
- `stat-arb`
- `optimal-execution`
- `portfolio-risk`
- `vol-surface`
- `backtesting-engine`

Wire outputs into the dashboard via API routes (`app/api/<slug>/`) or server actions when you implement each brief.
