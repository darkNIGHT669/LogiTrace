import { z } from "zod";

export const performanceSnapshotSchema = z
  .object({
    avgLatency: z.number(),
    documentScans: z.number(),
    throughput: z.number(),
    memoryUsage: z.number()
  })
  .strict();

export const performanceCompareResponseSchema = z
  .object({
    standard: performanceSnapshotSchema,
    optimized: performanceSnapshotSchema,
    metadata: z
      .object({
        latencyImprovementPct: z.number(),
        scanReductionPct: z.number(),
        throughputGainPct: z.number(),
        operation: z.string(),
        source: z.enum(["live", "simulation"]),
        benchmarkWindowMinutes: z.number().int().positive(),
        generatedAt: z.string().datetime(),
        cacheHit: z.boolean(),
        finOps: z
          .object({
            standardCostPerMillionUsd: z.number(),
            optimizedCostPerMillionUsd: z.number(),
            savingsPerMillionUsd: z.number(),
            savingsPct: z.number(),
            methodology: z.string(),
            assumptionNote: z.string()
          })
          .strict()
      })
      .strict()
  })
  .strict();

export type PerformanceCompareResponse = z.infer<
  typeof performanceCompareResponseSchema
>;

export const performanceHistoryItemSchema = z
  .object({
    id: z.string(),
    createdAt: z.string().datetime(),
    latencyImprovementPct: z.number(),
    scanReductionPct: z.number(),
    throughputGainPct: z.number(),
    standard: performanceSnapshotSchema,
    optimized: performanceSnapshotSchema
  })
  .strict();

export const performanceHistoryResponseSchema = z
  .object({
    items: z.array(performanceHistoryItemSchema)
  })
  .strict();

export type PerformanceHistoryResponse = z.infer<
  typeof performanceHistoryResponseSchema
>;
