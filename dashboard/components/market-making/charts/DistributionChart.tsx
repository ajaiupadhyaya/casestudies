"use client";

import { scaleLinear } from "d3-scale";
import { extent, max } from "d3-array";
import { line } from "d3-shape";
import { ChartFrame } from "./ChartFrame";
import { kdePoints, ecdfPoints } from "@/lib/market-making/kde";

interface DistributionChartProps {
  title: string;
  asSamples: number[];
  naiveSamples: number[];
  mode: "kde" | "ecdf";
}

export function DistributionChart({
  title,
  asSamples,
  naiveSamples,
  mode,
}: DistributionChartProps) {
  const asData = mode === "kde" ? kdePoints(asSamples) : ecdfPoints(asSamples);
  const naiveData = mode === "kde" ? kdePoints(naiveSamples) : ecdfPoints(naiveSamples);

  const allX = [...asData, ...naiveData].map((d) => d.x);
  const [xMin, xMax] = extent(allX) as [number, number];
  const yMax =
    mode === "kde"
      ? (max([...asData, ...naiveData], (d) => d.y) ?? 1) * 1.1
      : 1;

  return (
    <ChartFrame
      title={title}
      subtitle={mode === "kde" ? "Vertical lines: 5th percentile" : "Tail separation on the left"}
      width={560}
      height={260}
      legend={[
        { label: "AS", color: "#9a3412" },
        { label: "Naive", color: "#78716c" },
      ]}
    >
      {({ width: w, height: h, margin }) => {
        const xScale = scaleLinear().domain([xMin, xMax]).range([0, w]);
        const yScale = scaleLinear().domain([0, yMax]).range([h, 0]);
        const lineGen = line<{ x: number; y: number }>()
          .x((d) => xScale(d.x))
          .y((d) => yScale(d.y));

        const sortedAs = [...asSamples].sort((a, b) => a - b);
        const sortedNv = [...naiveSamples].sort((a, b) => a - b);
        const asQ05 = sortedAs[Math.floor(asSamples.length * 0.05)] ?? 0;
        const naiveQ05 = sortedNv[Math.floor(naiveSamples.length * 0.05)] ?? 0;

        return (
          <g transform={`translate(${margin.left},${margin.top})`}>
            {[0.25, 0.5, 0.75].map((t) => (
              <line
                key={t}
                x1={0}
                x2={w}
                y1={h * t}
                y2={h * t}
                stroke="#1a1714"
                strokeOpacity={0.05}
              />
            ))}
            <path
              d={lineGen(naiveData) ?? ""}
              fill="none"
              stroke="#78716c"
              strokeWidth={2}
              strokeLinecap="round"
              opacity={0.9}
            />
            <path
              d={lineGen(asData) ?? ""}
              fill="none"
              stroke="#9a3412"
              strokeWidth={2.5}
              strokeLinecap="round"
            />
            {mode === "kde" ? (
              <>
                <line
                  x1={xScale(naiveQ05)}
                  x2={xScale(naiveQ05)}
                  y1={0}
                  y2={h}
                  stroke="#78716c"
                  strokeDasharray="4 3"
                  opacity={0.5}
                />
                <line
                  x1={xScale(asQ05)}
                  x2={xScale(asQ05)}
                  y1={0}
                  y2={h}
                  stroke="#9a3412"
                  strokeDasharray="4 3"
                />
              </>
            ) : null}
            <text x={w / 2} y={h + 28} textAnchor="middle" fill="#6b6560" fontSize={10}>
              Terminal P&L
            </text>
          </g>
        );
      }}
    </ChartFrame>
  );
}
