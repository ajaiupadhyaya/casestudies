export const CROSS_CUTTING_STANDARDS = [
  {
    title: "Methodology must be visible",
    body: "Assumptions, validation, and reasoning are legible — the dashboard shows how you think, not only that code runs.",
  },
  {
    title: "Honest results beat flattering ones",
    body: "If a model barely beats its baseline, say so. A realistic Sharpe with an honest backtest beats an implausible one.",
  },
  {
    title: "State what is unrealistic",
    body: "Every project names where it departs from a real desk — that gap is a deliverable, not a disclaimer.",
  },
  {
    title: "Reproducibility",
    body: "Seed randomness. Same parameters → same results, so readers can trust and you can defend what they see.",
  },
] as const;
