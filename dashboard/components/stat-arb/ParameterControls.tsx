"use client";

import type { PipelineParams } from "@/lib/stat-arb/types";

interface ParameterControlsProps {
  params: PipelineParams;
  onChange: (p: PipelineParams) => void;
  candidates: { tickerA: string; tickerB: string }[];
}

function Slider({
  label,
  value,
  min,
  max,
  step,
  onChange,
  format,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (v: number) => void;
  format?: (v: number) => string;
}) {
  return (
    <label className="block">
      <span className="font-mono text-[10px] uppercase tracking-wider text-stone">
        {label}{" "}
        <span className="text-ink">{format ? format(value) : value}</span>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="mt-2 w-full accent-copper"
      />
    </label>
  );
}

export function ParameterControls({
  params,
  onChange,
  candidates,
}: ParameterControlsProps) {
  const set = (patch: Partial<PipelineParams>) => onChange({ ...params, ...patch });

  return (
    <div className="grid gap-6 sm:grid-cols-2">
      <Slider
        label="Lookback (days)"
        value={params.lookback}
        min={120}
        max={504}
        step={21}
        onChange={(lookback) => set({ lookback })}
      />
      <Slider
        label="IS fraction"
        value={params.isFraction}
        min={0.55}
        max={0.85}
        step={0.05}
        onChange={(isFraction) => set({ isFraction })}
        format={(v) => `${(v * 100).toFixed(0)}%`}
      />
      <Slider
        label="Entry threshold (σ)"
        value={params.kEntry}
        min={1}
        max={3}
        step={0.25}
        onChange={(kEntry) => set({ kEntry })}
      />
      <Slider
        label="Exit threshold (σ)"
        value={params.kExit}
        min={0.25}
        max={1.5}
        step={0.25}
        onChange={(kExit) => set({ kExit })}
      />
      <Slider
        label="Cost (bps / turnover)"
        value={params.costBps}
        min={0}
        max={50}
        step={1}
        onChange={(costBps) => set({ costBps })}
      />
      <Slider
        label="Min correlation"
        value={params.minCorr}
        min={0.3}
        max={0.9}
        step={0.05}
        onChange={(minCorr) => set({ minCorr })}
      />

      <label className="block sm:col-span-2">
        <span className="font-mono text-[10px] uppercase tracking-wider text-stone">
          Pair override
        </span>
        <select
          className="mt-2 w-full rounded-md border border-ink/10 bg-paper-elevated px-3 py-2 text-sm"
          value={
            params.tickerA && params.tickerB
              ? `${params.tickerA}:${params.tickerB}`
              : ""
          }
          onChange={(e) => {
            if (!e.target.value) {
              set({ tickerA: null, tickerB: null });
              return;
            }
            const [tickerA, tickerB] = e.target.value.split(":");
            set({ tickerA, tickerB });
          }}
        >
          <option value="">Auto (top cointegrated)</option>
          {candidates.map((c) => (
            <option key={`${c.tickerA}:${c.tickerB}`} value={`${c.tickerA}:${c.tickerB}`}>
              {c.tickerA} / {c.tickerB}
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}
