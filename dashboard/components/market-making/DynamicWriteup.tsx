"use client";

import { useEffect, useState } from "react";
import type { BatchResult, SimParams } from "@/lib/market-making/sim/types";
import {
  generateWriteup,
  type WriteupContent,
} from "@/lib/market-making/writeup-templates";

const STORAGE_KEY = "mm-writeup-overrides";

interface DynamicWriteupProps {
  params: SimParams;
  batch: BatchResult | null;
  section?: "questions" | "limitations" | "all";
}

export function DynamicWriteup({
  params,
  batch,
  section = "questions",
}: DynamicWriteupProps) {
  const generated = generateWriteup(params, batch);
  const [overrides, setOverrides] = useState<Partial<WriteupContent>>({});

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setOverrides(JSON.parse(raw));
    } catch {
      /* ignore */
    }
  }, []);

  const save = (key: keyof WriteupContent, value: string) => {
    const next = { ...overrides, [key]: value };
    setOverrides(next);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  };

  const allItems: { key: keyof WriteupContent; label: string }[] = [
    { key: "q1", label: "Why does the reservation price skew with inventory?" },
    { key: "q2", label: "What happens to the optimal spread as session-end approaches?" },
    { key: "q3", label: "Where does Avellaneda–Stoikov break against real markets?" },
    { key: "limitations", label: "Production gaps" },
  ];

  const items =
    section === "limitations"
      ? allItems.filter((i) => i.key === "limitations")
      : section === "questions"
        ? allItems.filter((i) => i.key !== "limitations")
        : allItems;

  return (
    <div className="space-y-6">
      {batch ? (
        <p className="rounded-md border border-sage/25 bg-sage/5 px-4 py-2 text-xs text-ink-muted">
          Numbers below reflect your last Monte Carlo run (N={batch.nSessions.toLocaleString()},
          seed={batch.seed}).
        </p>
      ) : null}
      {items.map(({ key, label }, idx) => (
        <article
          key={key}
          className="rounded-lg border border-ink/[0.06] bg-parchment/30 p-5"
          style={{ animationDelay: `${idx * 40}ms` }}
        >
          <h3 className="text-sm font-semibold text-ink">{label}</h3>
          <div className="mt-3 text-sm leading-[1.7] text-ink-muted whitespace-pre-wrap">
            {generated[key]}
          </div>
          <label className="mt-4 block">
            <span className="font-mono text-[10px] uppercase tracking-wider text-stone">
              Your notes (saved in browser)
            </span>
            <textarea
              className="mt-2 w-full resize-y rounded-md border border-ink/10 bg-paper-elevated px-3 py-2.5 text-sm text-ink shadow-sm transition-colors focus:border-copper/40 min-h-[80px]"
              placeholder="Extend or challenge the generated answer…"
              value={overrides[key] ?? ""}
              onChange={(e) => save(key, e.target.value)}
            />
          </label>
        </article>
      ))}
    </div>
  );
}
