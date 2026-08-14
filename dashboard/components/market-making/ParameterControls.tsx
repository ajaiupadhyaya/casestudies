"use client";

import type { SimParams } from "@/lib/market-making/sim/types";

interface ParameterControlsProps {
  params: SimParams;
  nSessions: number;
  onChange: (params: SimParams) => void;
  onSessionsChange: (n: number) => void;
}

function Slider({
  label,
  hint,
  value,
  min,
  max,
  step,
  onChange,
  format = (v: number) => v.toFixed(3),
}: {
  label: string;
  hint?: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (v: number) => void;
  format?: (v: number) => string;
}) {
  return (
    <label className="flex flex-col gap-2 rounded-lg border border-ink/[0.06] bg-parchment/30 p-4 transition-colors hover:border-copper/15 hover:bg-paper-elevated/50">
      <span className="flex items-baseline justify-between gap-2">
        <span className="text-sm font-medium text-ink">{label}</span>
        <span className="font-mono text-xs tabular-nums text-copper">{format(value)}</span>
      </span>
      {hint ? <span className="text-[11px] leading-snug text-stone">{hint}</span> : null}
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="w-full accent-copper"
      />
    </label>
  );
}

export function ParameterControls({
  params,
  nSessions,
  onChange,
  onSessionsChange,
}: ParameterControlsProps) {
  const set = (patch: Partial<SimParams>) => onChange({ ...params, ...patch });

  return (
    <div className="space-y-8">
      <div>
        <h3 className="font-mono text-[10px] uppercase tracking-[0.2em] text-copper">
          Model
        </h3>
        <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <Slider
            label="γ — risk aversion"
            hint="Inventory penalty in reservation price"
            value={params.gamma}
            min={0.01}
            max={0.5}
            step={0.01}
            onChange={(gamma) => set({ gamma })}
          />
          <Slider
            label="σ — volatility"
            value={params.sigma}
            min={0.005}
            max={0.08}
            step={0.001}
            onChange={(sigma) => set({ sigma })}
          />
          <Slider
            label="T — horizon"
            value={params.T}
            min={0.25}
            max={2}
            step={0.05}
            onChange={(T) => set({ T })}
            format={(v) => v.toFixed(2)}
          />
        </div>
      </div>

      <div>
        <h3 className="font-mono text-[10px] uppercase tracking-[0.2em] text-copper">
          Order flow
        </h3>
        <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <Slider
            label="A — base intensity"
            value={params.A}
            min={0.2}
            max={3}
            step={0.1}
            onChange={(A) => set({ A })}
          />
          <Slider
            label="k — distance decay"
            hint="κ in AS formulas"
            value={params.k}
            min={0.5}
            max={4}
            step={0.1}
            onChange={(k) => set({ k })}
          />
          <Slider
            label="δ_naive — benchmark spread"
            value={params.deltaNaive}
            min={0.003}
            max={0.03}
            step={0.001}
            onChange={(deltaNaive) => set({ deltaNaive })}
          />
        </div>
      </div>

      <div>
        <h3 className="font-mono text-[10px] uppercase tracking-[0.2em] text-copper">
          Risk & reproducibility
        </h3>
        <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <Slider
            label="q_max — inventory cap"
            value={params.qMax}
            min={10}
            max={100}
            step={5}
            onChange={(qMax) => set({ qMax })}
            format={(v) => String(Math.round(v))}
          />
          <Slider
            label="Seed"
            value={params.seed}
            min={1}
            max={9999}
            step={1}
            onChange={(seed) => set({ seed })}
            format={(v) => String(Math.round(v))}
          />
          <Slider
            label="Monte Carlo N"
            hint="1k–20k sessions"
            value={nSessions}
            min={1000}
            max={20000}
            step={500}
            onChange={onSessionsChange}
            format={(v) => v.toLocaleString()}
          />
        </div>
      </div>
    </div>
  );
}
