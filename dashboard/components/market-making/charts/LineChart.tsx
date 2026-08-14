"use client";

import { scaleLinear } from "d3-scale";
import { line, area } from "d3-shape";
import { extent } from "d3-array";
import { ChartFrame } from "./ChartFrame";

export interface LineSeries {
  key: string;
  data: { x: number; y: number }[];
  color: string;
  strokeWidth?: number;
  dashed?: boolean;
  fill?: boolean;
}

interface LineChartProps {
  title: string;
  subtitle?: string;
  series: LineSeries[];
  width?: number;
  height?: number;
  yLabel?: string;
  xLabel?: string;
  yDomain?: [number, number];
}

const W = 560;
const H = 260;

export function LineChart({
  title,
  subtitle,
  series,
  width = W,
  height = H,
  yLabel,
  xLabel,
  yDomain,
}: LineChartProps) {
  const allX = series.flatMap((s) => s.data.map((d) => d.x));
  const allY = series.flatMap((s) => s.data.map((d) => d.y));
  const xExt = extent(allX) as [number, number];
  const yExt = extent(allY) as [number, number];
  const xMin = xExt[0] ?? 0;
  const xMax = xExt[1] ?? 1;
  const yMin = yExt[0] ?? 0;
  const yMax = yExt[1] ?? 1;
  const yPad = (yMax - yMin) * 0.06 || 0.01;

  const legend = series.map((s) => ({
    label: s.key,
    color: s.color,
    dashed: s.dashed,
  }));

  return (
    <ChartFrame title={title} subtitle={subtitle} width={width} height={height} legend={legend}>
      {({ width: w, height: h, margin }) => {
        const xScale = scaleLinear()
          .domain([xMin, xMax === xMin ? xMax + 1 : xMax])
          .range([0, w]);
        const yScale = scaleLinear()
          .domain(yDomain ?? [yMin - yPad, yMax + yPad])
          .range([h, 0]);

        const lineGen = line<{ x: number; y: number }>()
          .x((d) => xScale(d.x))
          .y((d) => yScale(d.y));

        const areaGen = area<{ x: number; y: number }>()
          .x((d) => xScale(d.x))
          .y0(h)
          .y1((d) => yScale(d.y));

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
                strokeOpacity={0.06}
              />
            ))}
            {series.map((s) => (
              <g key={s.key}>
                {s.fill && s.data.length > 1 ? (
                  <path d={areaGen(s.data) ?? ""} fill={s.color} fillOpacity={0.14} />
                ) : null}
                <path
                  d={lineGen(s.data) ?? ""}
                  fill="none"
                  stroke={s.color}
                  strokeWidth={s.strokeWidth ?? 2}
                  strokeDasharray={s.dashed ? "5 4" : undefined}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </g>
            ))}
            {yLabel ? (
              <text
                x={-margin.left + 8}
                y={h / 2}
                transform={`rotate(-90, ${-margin.left + 8}, ${h / 2})`}
                fill="#6b6560"
                fontSize={10}
              >
                {yLabel}
              </text>
            ) : null}
            {xLabel ? (
              <text x={w / 2} y={h + 28} textAnchor="middle" fill="#6b6560" fontSize={10}>
                {xLabel}
              </text>
            ) : null}
          </g>
        );
      }}
    </ChartFrame>
  );
}
