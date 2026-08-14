"use client";

import { scaleLinear } from "d3-scale";
import { extent } from "d3-array";
import type { SimParams } from "@/lib/market-making/sim/types";
import { spreadSurface, skewSurface } from "@/lib/market-making/sim/as-quotes";
import { ChartFrame } from "./ChartFrame";

interface HeatmapChartProps {
  params: SimParams;
  mode: "spread" | "skew";
}

export function HeatmapChart({ params, mode }: HeatmapChartProps) {
  const qVals = Array.from({ length: 21 }, (_, i) => -params.qMax + (i * 2 * params.qMax) / 20);
  const tauVals = Array.from({ length: 25 }, (_, i) => (i / 24) * params.T);

  const cells: { q: number; tau: number; v: number }[] = [];
  for (const tau of tauVals) {
    for (const q of qVals) {
      const v =
        mode === "spread"
          ? spreadSurface(tau, q, params)
          : skewSurface(params.s0, q, tau, params);
      cells.push({ q, tau, v });
    }
  }

  const vExtent = extent(cells, (c) => c.v) as [number, number];

  return (
    <ChartFrame
      title={mode === "spread" ? "δ*(τ, q)" : "Reservation skew r − S"}
      subtitle="Closed-form AS · theory panel"
      width={560}
      height={280}
    >
      {({ width: w, height: h, margin }) => {
        const cw = w / qVals.length;
        const ch = h / tauVals.length;
        const cScale = scaleLinear().domain(vExtent).range([0.06, 0.85]);

        return (
          <g transform={`translate(${margin.left},${margin.top})`}>
            {cells.map((c, i) => {
              const xi = qVals.indexOf(c.q);
              const yi = tauVals.indexOf(c.tau);
              const t = cScale(c.v);
              return (
                <rect
                  key={i}
                  x={xi * cw}
                  y={yi * ch}
                  width={cw + 0.5}
                  height={ch + 0.5}
                  fill={`rgba(154, 52, 18, ${t})`}
                  rx={0.5}
                />
              );
            })}
            <text x={w / 2} y={h + 26} textAnchor="middle" fill="#6b6560" fontSize={10}>
              Inventory q
            </text>
            <text
              x={-10}
              y={h / 2}
              textAnchor="middle"
              transform={`rotate(-90, -10, ${h / 2})`}
              fill="#6b6560"
              fontSize={10}
            >
              Time remaining τ
            </text>
          </g>
        );
      }}
    </ChartFrame>
  );
}
