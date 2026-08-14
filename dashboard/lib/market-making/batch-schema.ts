import { z } from "zod";

export const batchRequestSchema = z.object({
  params: z.object({
    gamma: z.number().positive(),
    sigma: z.number().positive(),
    A: z.number().positive(),
    k: z.number().positive(),
    T: z.number().positive(),
    dt: z.number().positive(),
    qMax: z.number().int().positive(),
    deltaNaive: z.number().positive(),
    s0: z.number().positive(),
    seed: z.number().int(),
  }),
  nSessions: z.number().int().min(500).max(20000),
});

export type BatchRequest = z.infer<typeof batchRequestSchema>;
