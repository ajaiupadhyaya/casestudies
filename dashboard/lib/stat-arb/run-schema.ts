import { z } from "zod";

export const runRequestSchema = z.object({
  params: z.object({
    lookback: z.number().int().min(60).max(756),
    kEntry: z.number().min(0.5).max(4),
    kExit: z.number().min(0).max(3),
    costBps: z.number().min(0).max(100),
    isFraction: z.number().min(0.5).max(0.9),
    walkEstimateDays: z.number().int().min(60).max(504),
    walkTradeDays: z.number().int().min(21).max(126),
    minCorr: z.number().min(0).max(1),
    maxScreenResults: z.number().int().min(5).max(50),
    seed: z.number().int(),
    tickerA: z.string().nullable().optional(),
    tickerB: z.string().nullable().optional(),
  }),
});
