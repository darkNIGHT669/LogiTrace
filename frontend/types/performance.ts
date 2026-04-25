import { z } from "zod";

export interface PerformanceSnapshot {
  avgLatency: number;
  documentScans: number;
  throughput: number;
  memoryUsage: number;
}

export interface PerformanceMetadata {
  latencyImprovementPct: number;
  scanReductionPct: number;
  throughputGainPct: number;
  operation: string;
  source: "live" | "simulation";
  benchmarkWindowMinutes: number;
  generatedAt: string;
  cacheHit: boolean;
  finOps: {
    standardCostPerMillionUsd: number;
    optimizedCostPerMillionUsd: number;
    savingsPerMillionUsd: number;
    savingsPct: number;
    methodology: string;
    assumptionNote: string;
  };
}

export interface PerformanceCompareResponse {
  standard: PerformanceSnapshot;
  optimized: PerformanceSnapshot;
  metadata: PerformanceMetadata;
}

export const emptyPerformanceCompareResponse: PerformanceCompareResponse = {
  standard: {
    avgLatency: 0,
    documentScans: 0,
    throughput: 0,
    memoryUsage: 0
  },
  optimized: {
    avgLatency: 0,
    documentScans: 0,
    throughput: 0,
    memoryUsage: 0
  },
  metadata: {
    latencyImprovementPct: 0,
    operation: "",
    source: "simulation",
    scanReductionPct: 0,
    throughputGainPct: 0,
    benchmarkWindowMinutes: 0,
    generatedAt: "",
    cacheHit: false,
    finOps: {
      standardCostPerMillionUsd: 0,
      optimizedCostPerMillionUsd: 0,
      savingsPerMillionUsd: 0,
      savingsPct: 0,
      methodology: "",
      assumptionNote: ""
    }
  }
};

export const performanceSnapshotSchema = z.object({
  avgLatency: z.number(),
  documentScans: z.number(),
  throughput: z.number(),
  memoryUsage: z.number()
});

export const performanceCompareResponseSchema = z.object({
  standard: performanceSnapshotSchema,
  optimized: performanceSnapshotSchema,
  metadata: z.object({
    latencyImprovementPct: z.number(),
    scanReductionPct: z.number(),
    throughputGainPct: z.number(),
    operation: z.string(),
    source: z.enum(["live", "simulation"]),
    benchmarkWindowMinutes: z.number().int().positive(),
    generatedAt: z.string().datetime(),
    cacheHit: z.boolean(),
    finOps: z.object({
      standardCostPerMillionUsd: z.number(),
      optimizedCostPerMillionUsd: z.number(),
      savingsPerMillionUsd: z.number(),
      savingsPct: z.number(),
      methodology: z.string(),
      assumptionNote: z.string()
    })
  })
});

export const performanceHistoryItemSchema = z.object({
  id: z.string(),
  createdAt: z.string().datetime(),
  latencyImprovementPct: z.number(),
  scanReductionPct: z.number(),
  throughputGainPct: z.number(),
  standard: performanceSnapshotSchema,
  optimized: performanceSnapshotSchema
});

export const performanceHistoryResponseSchema = z.object({
  items: z.array(performanceHistoryItemSchema)
});

export type PerformanceHistoryItem = z.infer<typeof performanceHistoryItemSchema>;
export type PerformanceHistoryResponse = z.infer<typeof performanceHistoryResponseSchema>;
