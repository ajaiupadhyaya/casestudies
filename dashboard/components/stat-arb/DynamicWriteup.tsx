"use client";

import { useEffect, useState } from "react";
import type { PipelineResult } from "@/lib/stat-arb/types";
import {
  generateWriteup,
  type WriteupContent,
} from "@/lib/stat-arb/writeup-templates";

const STORAGE_KEY = "stat-arb-writeup-overrides";

export function DynamicWriteup({
  result,
  section = "questions",
}: {
  result: PipelineResult | null;
  section?: "questions" | "limitations" | "all";
}) {
  const generated = generateWriteup(result);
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
    { key: "q1", label: "Why cointegration rather than correlation?" },
    { key: "q2", label: "Why do most pairs fail live?" },
    { key: "q3", label: "Threshold tradeoff: frequency vs edge" },
    { key: "limitations", label: "Honest limitations" },
  ];

  const items =
    section === "limitations"
      ? allItems.filter((i) => i.key === "limitations")
      : section === "questions"
        ? allItems.filter((i) => i.key !== "limitations")
        : allItems;

  return (
    <div className="space-y-6">
      {items.map(({ key, label }) => (
        <article
          key={key}
          className="rounded-lg border border-ink/[0.06] bg-parchment/30 p-5"
        >
          <h3 className="text-sm font-semibold text-ink">{label}</h3>
          <div className="mt-3 whitespace-pre-wrap text-sm leading-[1.7] text-ink-muted">
            {generated[key]}
          </div>
          <label className="mt-4 block">
            <span className="font-mono text-[10px] uppercase tracking-wider text-stone">
              Your notes (saved in browser)
            </span>
            <textarea
              className="mt-2 min-h-[80px] w-full resize-y rounded-md border border-ink/10 bg-paper-elevated px-3 py-2.5 text-sm text-ink"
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
