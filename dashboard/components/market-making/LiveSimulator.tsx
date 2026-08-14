"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { SimParams } from "@/lib/market-making/sim/types";
import {
  simulateSession,
  simulateSessionPair,
} from "@/lib/market-making/sim/simulate-session";
import { LineChart } from "./charts/LineChart";
import { QuoteChart } from "./charts/QuoteChart";
import { IntensityChart } from "./charts/IntensityChart";

type ViewMode = "as" | "naive" | "overlay";

interface LiveSimulatorProps {
  params: SimParams;
}

export function LiveSimulator({ params }: LiveSimulatorProps) {
  const [playing, setPlaying] = useState(false);
  const [step, setStep] = useState(0);
  const [speed, setSpeed] = useState(36);
  const [view, setView] = useState<ViewMode>("as");
  const [sessionKey, setSessionKey] = useState(0);

  const { as: asSession, naive: naiveSession } = useMemo(
    () => simulateSessionPair(params, true),
    [params, sessionKey]
  );

  const activeSession = view === "naive" ? naiveSession : asSession;
  const maxStep = activeSession.steps.length - 1;
  const progress = maxStep > 0 ? step / maxStep : 0;

  useEffect(() => {
    setStep(0);
    setPlaying(false);
  }, [params, sessionKey]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.code === "Space") {
        e.preventDefault();
        setPlaying((p) => !p);
      }
      if (e.code === "ArrowRight") setStep((s) => Math.min(maxStep, s + 1));
      if (e.code === "ArrowLeft") setStep((s) => Math.max(0, s - 1));
      if (e.code === "KeyR") {
        setSessionKey((k) => k + 1);
        setPlaying(false);
        setStep(0);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [maxStep]);

  useEffect(() => {
    if (!playing) return;
    const id = setInterval(() => {
      setStep((s) => {
        if (s >= maxStep) {
          setPlaying(false);
          return maxStep;
        }
        return s + 1;
      });
    }, speed);
    return () => clearInterval(id);
  }, [playing, speed, maxStep]);

  const asPoint = asSession.steps[step];
  const visibleSteps = activeSession.steps.slice(0, step + 1);
  const visibleFills = activeSession.fills.filter((f) => f.step <= step);

  const invSeries = useMemo(
    () => [
      {
        key: "Inventory",
        data: visibleSteps.map((s) => ({ x: s.t, y: s.inventory })),
        color: "#9a3412",
        fill: true,
      },
    ],
    [visibleSteps]
  );

  const spreadSeries = useMemo(
    () => [
      {
        key: "δ*",
        data: visibleSteps.map((s) => ({ x: s.t, y: s.deltaHalf })),
        color: "#9a3412",
      },
      {
        key: "Skew",
        data: visibleSteps.map((s) => ({ x: s.t, y: s.skew })),
        color: "#78716c",
        dashed: true,
      },
    ],
    [visibleSteps]
  );

  const reset = useCallback(() => {
    setSessionKey((k) => k + 1);
    setPlaying(false);
    setStep(0);
  }, []);

  const bidDist = asPoint ? asPoint.mid - asPoint.bid : undefined;
  const askDist = asPoint ? asPoint.ask - asPoint.mid : undefined;

  return (
    <div className="space-y-5">
      <div className="rounded-lg border border-ink/[0.08] bg-paper-elevated/80 p-4 shadow-[var(--shadow-soft)]">
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            className="btn-primary"
            aria-pressed={playing}
          >
            {playing ? "Pause" : "Play"}
          </button>
          <button type="button" onClick={reset} className="btn-secondary">
            Reset
          </button>
          <label className="flex items-center gap-2 text-xs text-stone">
            <span className="font-mono uppercase tracking-wider">Speed</span>
            <input
              type="range"
              min={12}
              max={100}
              value={speed}
              onChange={(e) => setSpeed(Number(e.target.value))}
              className="accent-copper w-20"
              aria-label="Playback speed"
            />
          </label>
          <label className="flex min-w-[140px] flex-1 items-center gap-2 text-xs text-stone">
            <span className="font-mono uppercase tracking-wider shrink-0">Step</span>
            <input
              type="range"
              min={0}
              max={maxStep}
              value={step}
              onChange={(e) => setStep(Number(e.target.value))}
              className="accent-copper flex-1"
              aria-label="Simulation step"
            />
            <span className="font-mono text-[10px] text-ink shrink-0">
              {step}/{maxStep}
            </span>
          </label>
          <div className="flex gap-1 rounded-md border border-ink/10 p-0.5 bg-parchment/50">
            {(["as", "naive", "overlay"] as ViewMode[]).map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => setView(v)}
                className={`rounded px-3 py-1.5 text-[10px] font-mono uppercase tracking-widest transition-colors ${
                  view === v
                    ? "bg-copper text-white shadow-sm"
                    : "text-stone hover:text-ink"
                }`}
              >
                {v}
              </button>
            ))}
          </div>
        </div>
        <div className="mt-3 h-1 overflow-hidden rounded-full bg-ink/8">
          <div
            className="h-full rounded-full bg-copper transition-[width] duration-150 ease-out"
            style={{ width: `${progress * 100}%` }}
          />
        </div>
        <p className="mt-2 text-[10px] text-stone">
          Keyboard: Space play/pause · ←/→ step · R reset
        </p>
      </div>

      <div className="grid gap-5 xl:grid-cols-2">
        <div className="xl:col-span-2">
          <QuoteChart
            title="Price, reservation & quote band"
            subtitle={`q = ${asPoint?.inventory.toFixed(0) ?? 0} · τ = ${asPoint?.tau.toFixed(3) ?? "—"} · skew = ${asPoint?.skew.toFixed(4) ?? "—"}`}
            steps={visibleSteps}
            fills={visibleFills}
            overlaySteps={
              view === "overlay" ? naiveSession.steps.slice(0, step + 1) : undefined
            }
            height={320}
          />
        </div>
        <LineChart
          title="Inventory"
          subtitle={`Hard limit ±${params.qMax}`}
          series={invSeries}
          yDomain={[-params.qMax * 1.15, params.qMax * 1.15]}
          yLabel="q"
          xLabel="Time"
        />
        <LineChart
          title="Spread anatomy"
          subtitle="Half-spread δ* and reservation skew"
          series={spreadSeries}
          yLabel="Level"
          xLabel="Time"
        />
        <IntensityChart params={params} bidDist={bidDist} askDist={askDist} />
      </div>

      <div className="flex flex-wrap gap-4 rounded-md border border-ink/8 bg-parchment/40 px-4 py-3 text-xs">
        <div>
          <span className="font-mono uppercase tracking-wider text-stone">Terminal P&L</span>
          <p className="mt-0.5 font-mono text-ink">
            <span className="text-copper">AS</span> {asSession.terminalPnl.toFixed(4)}
            <span className="mx-2 text-stone">·</span>
            <span className="text-stone">Naive</span> {naiveSession.terminalPnl.toFixed(4)}
          </p>
        </div>
        <div>
          <span className="font-mono uppercase tracking-wider text-stone">Fills (AS)</span>
          <p className="mt-0.5 font-mono text-ink">{asSession.fills.length} events</p>
        </div>
        <div>
          <span className="font-mono uppercase tracking-wider text-stone">Path</span>
          <p className="mt-0.5 text-stone">Shared mid shocks · independent fill RNGs</p>
        </div>
      </div>
    </div>
  );
}
