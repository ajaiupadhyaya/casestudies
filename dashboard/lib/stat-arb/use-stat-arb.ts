"use client";

import { useCallback, useState } from "react";
import type { PipelineParams, PipelineResult } from "./types";

const CACHE_KEY = "stat-arb-run-cache";

export function useStatArbRun() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<PipelineResult | null>(() => {
    if (typeof window === "undefined") return null;
    try {
      const raw = sessionStorage.getItem(CACHE_KEY);
      return raw ? (JSON.parse(raw) as PipelineResult) : null;
    } catch {
      return null;
    }
  });

  const run = useCallback(async (params: PipelineParams) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/stat-arb/run", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ params }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? `HTTP ${res.status}`);
      setResult(data as PipelineResult);
      sessionStorage.setItem(CACHE_KEY, JSON.stringify(data));
      return data as PipelineResult;
    } catch (e) {
      const message = e instanceof Error ? e.message : "Pipeline failed";
      setError(message);
      throw e;
    } finally {
      setLoading(false);
    }
  }, []);

  return { result, loading, error, run };
}
