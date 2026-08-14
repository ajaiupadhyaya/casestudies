"use client";

import { scaleLinear } from "d3-scale";
import { line, area } from "d3-shape";
import type { SimParams } from "@/lib/market-making/sim/types";
import { intensity } from "@/lib/market-making/sim/arrival";
import { ChartFrame } from "./ChartFrame";

interface IntensityChartProps {
  params: SimParams;
  bidDist?: number;
  askDist?: number;
}

export function IntensityChart({ params, bidDist, askDist }: IntensityChartProps) {
  const deltas = Array.from({ length: 50 }, (_, i) => (i / 49) * 0.08);
  const data = deltas.map((d) => ({ x: d, y: intensity(d, params) }));

  return (
    <ChartFrame
      title="λ(δ) = A · exp(−kδ)"
      subtitle="Live markers at current bid/ask distances"
      width={560}
      height={260}
      legend={[
        { label: "λ(δ)", color: "#9a3412" },
        ...(bidDist != null ? [{ label: "Bid", color: "#3d6b4f" }] : []),
        ...(askDist != null ? [{ label: "Ask", color: "#b45309" }] : []),
      ]}
    >
      {({ width: w, height: h, margin }) => {
        const xScale = scaleLinear().domain([0, 0.08]).range([0, w]);
        const yMax = intensity(0, params) * 1.08;
        const yScale = scaleLinear().domain([0, yMax]).range([h, 0]);
        const lineGen = line<{ x: number; y: number }>()
          .x((d) => xScale(d.x))
          .y((d) => yScale(d.y));
        const areaGen = area<{ x: number; y: number }>()
          .x((d) => xScale(d.x))
          .y0(h)
          .y1((d) => yScale(d.y));

        return (
          <g transform={`translate(${margin.left},${margin.top})`}>
            <path d={areaGen(data) ?? ""} fill="#9a3412" fillOpacity={0.12} />
            <path
              d={lineGen(data) ?? ""}
              fill="none"
              stroke="#9a3412"
              strokeWidth={2}
              strokeLinecap="round"
            />
            {bidDist != null ? (
              <g>
                <line
                  x1={xScale(bidDist)}
                  x2={xScale(bidDist)}
                  y1={0}
                  y2={h}
                  stroke="#3d6b4f"
                  strokeDasharray="3 2"
                  opacity={0.4}
                />
                <circle
                  cx={xScale(bidDist)}
                  cy={yScale(intensity(bidDist, params))}
                  r={5}
                  fill="#3d6b4f"
                />
              </g>
            ) : null}
            {askDist != null ? (
              <g>
                <line
                  x1={xScale(askDist)}
                  x2={xScale(askDist)}
                  y1={0}
                  y2={h}
                  stroke="#b45309"
                  strokeDasharray="3 2"
                  opacity={0.4}
                />
                <circle
                  cx={xScale(askDist)}
                  cy={yScale(intensity(askDist, params))}
                  r={5}
                  fill="#b45309"
                />
              </g>
            ) : null}
            <text x={w / 2} y={h + 28} textAnchor="middle" fill="#6b6560" fontSize={10}>
              Quote distance δ
            </text>
          </g>
        );
      }}
    </ChartFrame>
  );
}
