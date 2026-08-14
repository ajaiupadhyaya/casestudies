"use client";

import { scaleLinear } from "d3-scale";
import { extent, max } from "d3-array";
import { kdePoints } from "@/lib/market-making/kde";
import { ChartFrame } from "./ChartFrame";

interface ViolinChartProps {
  asSamples: number[];
  naiveSamples: number[];
}

const W = 560;
const H = 260;

export function ViolinChart({ asSamples, naiveSamples }: ViolinChartProps) {
  const asKde = kdePoints(asSamples, 60);
  const naiveKde = kdePoints(naiveSamples, 60);
  const allX = [...asKde, ...naiveKde].map((d) => d.x);
  const [xMin, xMax] = extent(allX) as [number, number];
  const yMax = max([...asKde, ...naiveKde], (d) => d.y) ?? 1;
  const halfWidth = 70;

  return (
    <ChartFrame
      title="P&L distribution shape"
      subtitle="Kernel density — mirrored violin"
      width={W}
      height={H}
      legend={[
        { label: "AS", color: "#9a3412" },
        { label: "Naive", color: "#78716c" },
      ]}
    >
      {({ width: w, height: h, margin }) => {
        const xScale = scaleLinear().domain([xMin, xMax]).range([0, w]);
        const dScale = scaleLinear().domain([0, yMax]).range([0, halfWidth]);

        const mirrorPath = (
          kde: { x: number; y: number }[],
          cy: number,
          sign: number
        ) => {
          if (kde.length < 2) return "";
          const top = kde
            .map((d) => `${xScale(d.x)},${cy - sign * dScale(d.y)}`)
            .join(" L ");
          const bot = [...kde]
            .reverse()
            .map((d) => `${xScale(d.x)},${cy + sign * dScale(d.y)}`)
            .join(" L ");
          return `M ${top} L ${bot} Z`;
        };

        const cyAs = h * 0.38;
        const cyNv = h * 0.68;

        return (
          <g transform={`translate(${margin.left},${margin.top})`}>
            <line x1={0} x2={w} y1={cyAs} y2={cyAs} stroke="#1a1714" strokeOpacity={0.08} />
            <line x1={0} x2={w} y1={cyNv} y2={cyNv} stroke="#1a1714" strokeOpacity={0.08} />
            <path d={mirrorPath(naiveKde, cyNv, 1)} fill="#78716c" fillOpacity={0.35} />
            <path d={mirrorPath(asKde, cyAs, 1)} fill="#9a3412" fillOpacity={0.4} />
            <text x={4} y={cyAs + 4} fill="#9a3412" fontSize={10} fontFamily="monospace">
              AS
            </text>
            <text x={4} y={cyNv + 4} fill="#78716c" fontSize={10} fontFamily="monospace">
              Naive
            </text>
            <text x={w / 2} y={h + 24} textAnchor="middle" fill="#6b6560" fontSize={10}>
              Terminal P&L
            </text>
          </g>
        );
      }}
    </ChartFrame>
  );
}
