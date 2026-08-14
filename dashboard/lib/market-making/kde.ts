import { extent } from "d3-array";

/** Gaussian KDE for histogram overlay */
export function kdePoints(
  samples: number[],
  bins = 80
): { x: number; y: number }[] {
  if (samples.length === 0) return [];
  const [min, max] = extent(samples) as [number, number];
  const pad = (max - min) * 0.15 || 1;
  const lo = min - pad;
  const hi = max + pad;
  const n = samples.length;
  const std = Math.sqrt(
    samples.reduce((s, x) => s + x * x, 0) / n -
      (samples.reduce((a, b) => a + b, 0) / n) ** 2
  ) || 1;
  const bandwidth = 1.06 * std * Math.pow(n, -0.2);

  const xs: number[] = [];
  for (let i = 0; i <= bins; i++) {
    xs.push(lo + ((hi - lo) * i) / bins);
  }

  const kernel = (u: number) =>
    (1 / Math.sqrt(2 * Math.PI)) * Math.exp(-0.5 * u * u);

  return xs.map((x) => {
    let density = 0;
    for (const s of samples) {
      const u = (x - s) / bandwidth;
      density += kernel(u);
    }
    density /= n * bandwidth;
    return { x, y: density };
  });
}

export function histogramBins(
  samples: number[],
  bins = 50
): { x0: number; x1: number; count: number }[] {
  if (samples.length === 0) return [];
  const [min, max] = extent(samples) as [number, number];
  const pad = (max - min) * 0.05 || 1;
  const lo = min - pad;
  const hi = max + pad;
  const width = (hi - lo) / bins;
  const counts = Array(bins).fill(0);
  for (const s of samples) {
    let i = Math.floor((s - lo) / width);
    if (i >= bins) i = bins - 1;
    if (i < 0) i = 0;
    counts[i]++;
  }
  return counts.map((count, i) => ({
    x0: lo + i * width,
    x1: lo + (i + 1) * width,
    count,
  }));
}

export function ecdfPoints(samples: number[]): { x: number; y: number }[] {
  const sorted = [...samples].sort((a, b) => a - b);
  return sorted.map((x, i) => ({
    x,
    y: (i + 1) / sorted.length,
  }));
}
