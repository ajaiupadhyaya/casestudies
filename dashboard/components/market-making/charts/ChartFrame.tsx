"use client";

import type { ReactNode } from "react";

interface ChartFrameProps {
  title: string;
  subtitle?: string;
  width?: number;
  height?: number;
  legend?: { label: string; color: string; dashed?: boolean }[];
  children: (dims: {
    width: number;
    height: number;
    margin: typeof MARGIN;
  }) => ReactNode;
}

export const MARGIN = { top: 24, right: 20, bottom: 36, left: 52 };

export function ChartFrame({
  title,
  subtitle,
  width = 560,
  height = 280,
  legend,
  children,
}: ChartFrameProps) {
  const innerW = width - MARGIN.left - MARGIN.right;
  const innerH = height - MARGIN.top - MARGIN.bottom;

  return (
    <figure
      className="group rounded-lg border border-ink/[0.08] bg-paper-elevated/90 p-4 shadow-[var(--shadow-soft)] transition-shadow hover:shadow-[var(--shadow-card)]"
      style={{ animationDelay: "0ms" }}
    >
      <figcaption className="mb-3 flex flex-wrap items-start justify-between gap-2">
        <div>
          <span className="font-mono text-[10px] font-medium uppercase tracking-[0.2em] text-copper">
            {title}
          </span>
          {subtitle ? (
            <p className="mt-1 text-xs leading-relaxed text-stone">{subtitle}</p>
          ) : null}
        </div>
        {legend && legend.length > 0 ? (
          <ul className="flex flex-wrap gap-3">
            {legend.map((l) => (
              <li key={l.label} className="flex items-center gap-1.5 text-[10px] text-stone">
                <span
                  className="h-0.5 w-4 rounded-full"
                  style={{
                    background: l.dashed ? "repeating-linear-gradient(90deg, l.color 0 3px, transparent 3px 6px)" : l.color,
                    backgroundColor: l.dashed ? undefined : l.color,
                  }}
                />
                {l.label}
              </li>
            ))}
          </ul>
        ) : null}
      </figcaption>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="h-auto w-full max-w-full overflow-visible"
        role="img"
        aria-label={title}
        preserveAspectRatio="xMidYMid meet"
      >
        {children({ width: innerW, height: innerH, margin: MARGIN })}
      </svg>
    </figure>
  );
}
