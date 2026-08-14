"use client";

import { useCallback, useState } from "react";
import type { BatchResult, SimParams } from "@/lib/market-making/sim/types";

const CACHE_KEY = "mm-batch-cache";

export function useBatch() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<BatchResult | null>(() => {
    if (typeof window === "undefined") return null;
    try {
      const raw = sessionStorage.getItem(CACHE_KEY);
      return raw ? (JSON.parse(raw) as BatchResult) : null;
    } catch {
      return null;
    }
  });

  const run = useCallback(async (params: SimParams, nSessions: number) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/market-making/batch", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ params, nSessions }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error ?? `HTTP ${res.status}`);
      }
      const data = (await res.json()) as BatchResult;
      setResult(data);
      sessionStorage.setItem(CACHE_KEY, JSON.stringify(data));
      return data;
    } catch (e) {
      const message = e instanceof Error ? e.message : "Batch failed";
      try {
        const { runBatch } = await import("@/lib/market-making/sim/metrics");
        const fallback = runBatch(params, nSessions, "typescript");
        setResult(fallback);
        sessionStorage.setItem(CACHE_KEY, JSON.stringify(fallback));
        return fallback;
      } catch {
        setError(message);
        throw e;
      }
    } finally {
      setLoading(false);
    }
  }, []);

  return { result, loading, error, run };
}
