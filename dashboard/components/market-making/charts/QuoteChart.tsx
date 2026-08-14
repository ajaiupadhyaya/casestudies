"use client";

import { scaleLinear } from "d3-scale";
import { line, area } from "d3-shape";
import { extent } from "d3-array";
import type { FillEvent, SessionStep } from "@/lib/market-making/sim/types";
import { ChartFrame } from "./ChartFrame";

interface QuoteChartProps {
  title: string;
  subtitle?: string;
  steps: SessionStep[];
  fills: FillEvent[];
  overlaySteps?: SessionStep[];
  height?: number;
}

const W = 560;
const H = 300;

export function QuoteChart({
  title,
  subtitle,
  steps,
  fills,
  overlaySteps,
  height = H,
}: QuoteChartProps) {
  if (steps.length === 0) return null;

  const allY = steps.flatMap((s) => [s.mid, s.bid, s.ask, s.reservation]);
  if (overlaySteps?.length) {
    allY.push(...overlaySteps.flatMap((s) => [s.bid, s.ask]));
  }
  const [yMin, yMax] = extent(allY) as [number, number];
  const pad = (yMax - yMin) * 0.08 || 0.01;
  const [xMin, xMax] = extent(steps, (s) => s.t) as [number, number];

  const visibleFills = fills.filter((f) => f.step < steps.length);

  return (
    <ChartFrame
      title={title}
      subtitle={subtitle}
      width={W}
      height={height}
      legend={[
        { label: "Mid", color: "#1a1714" },
        { label: "Reservation", color: "#9a3412", dashed: true },
        { label: "Bid / Ask", color: "#3d6b4f" },
        ...(overlaySteps ? [{ label: "Naive", color: "#a8a29e", dashed: true }] : []),
      ]}
    >
      {({ width: w, height: h, margin }) => {
        const xScale = scaleLinear()
          .domain([xMin, xMax || 1])
          .range([0, w]);
        const yScale = scaleLinear()
          .domain([yMin - pad, yMax + pad])
          .range([h, 0]);

        const ribbonGen = area<SessionStep>()
          .x((d) => xScale(d.t))
          .y0((d) => yScale(d.bid))
          .y1((d) => yScale(d.ask));

        const pathY = (accessor: (d: SessionStep) => number) =>
          line<SessionStep>()
            .x((d) => xScale(d.t))
            .y((d) => yScale(accessor(d)));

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

            <path d={ribbonGen(steps) ?? ""} fill="#3d6b4f" fillOpacity={0.12} />

            {overlaySteps && overlaySteps.length > 1 ? (
              <>
                <path
                  d={pathY((d) => d.bid)(overlaySteps) ?? ""}
                  fill="none"
                  stroke="#a8a29e"
                  strokeWidth={1}
                  strokeDasharray="3 2"
                  opacity={0.75}
                />
                <path
                  d={pathY((d) => d.ask)(overlaySteps) ?? ""}
                  fill="none"
                  stroke="#a8a29e"
                  strokeWidth={1}
                  strokeDasharray="3 2"
                  opacity={0.75}
                />
              </>
            ) : null}

            <path d={pathY((d) => d.mid)(steps) ?? ""} fill="none" stroke="#1a1714" strokeWidth={1.75} />
            <path
              d={pathY((d) => d.reservation)(steps) ?? ""}
              fill="none"
              stroke="#9a3412"
              strokeWidth={1.5}
              strokeDasharray="5 4"
            />
            <path d={pathY((d) => d.bid)(steps) ?? ""} fill="none" stroke="#3d6b4f" strokeWidth={1} />
            <path d={pathY((d) => d.ask)(steps) ?? ""} fill="none" stroke="#b45309" strokeWidth={1} />

            {visibleFills.map((f, i) => {
              const step = steps[f.step];
              if (!step) return null;
              const cx = xScale(step.t);
              const cy = yScale(f.price);
              const up = f.side === "ask";
              return (
                <g key={`${f.step}-${i}`} transform={`translate(${cx},${cy})`}>
                  <circle r={3.5} fill={up ? "#b45309" : "#3d6b4f"} />
                  <path
                    d={up ? "M0,-8 L4.5,1.5 L-4.5,1.5 Z" : "M0,8 L4.5,-1.5 L-4.5,-1.5 Z"}
                    fill={up ? "#b45309" : "#3d6b4f"}
                  />
                </g>
              );
            })}

            <text x={w / 2} y={h + 28} textAnchor="middle" fill="#6b6560" fontSize={10}>
              Session time
            </text>
          </g>
        );
      }}
    </ChartFrame>
  );
}
