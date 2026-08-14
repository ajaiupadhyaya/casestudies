import type { SeriesPoint } from "@/lib/stat-arb/types";

export function toIndexedSeries(
  points: SeriesPoint[],
  dates?: string[]
): { x: number; y: number; label?: string }[] {
  return points.map((p, i) => ({
    x: i,
    y: p.v ?? 0,
    label: dates?.[i] ?? p.t,
  }));
}

export function findSplitIndex(dates: string[], splitDate: string): number {
  const i = dates.findIndex((d) => d >= splitDate);
  return i >= 0 ? i : dates.length - 1;
}
