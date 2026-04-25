import { prisma } from "../config/prisma";
import {
  performanceHistoryResponseSchema,
  type PerformanceCompareResponse,
  type PerformanceHistoryResponse
} from "../contracts/performance.schema";

const SNAPSHOT_LABEL = "performance-lab-snapshot";

let lastPersistAt = 0;
const PERSIST_INTERVAL_MS = 45_000;

export const maybePersistBenchmark = async (
  data: PerformanceCompareResponse
): Promise<void> => {
  const now = Date.now();
  if (now - lastPersistAt < PERSIST_INTERVAL_MS) {
    return;
  }
  lastPersistAt = now;

  try {
    await prisma.performanceMetric.create({
      data: {
        label: SNAPSHOT_LABEL,
        latencyMs: Math.round(data.standard.avgLatency),
        documentScans: data.standard.documentScans,
        improvementPct: data.metadata.latencyImprovementPct,
        source: JSON.stringify({
          scanReductionPct: data.metadata.scanReductionPct,
          throughputGainPct: data.metadata.throughputGainPct,
          standard: data.standard,
          optimized: data.optimized
        })
      }
    });
  } catch (error) {
    console.error("[benchmarkHistory] persist failed", error);
  }
};

export const getPerformanceHistory = async (
  limit: number
): Promise<PerformanceHistoryResponse> => {
  const rows = await prisma.performanceMetric.findMany({
    where: { label: SNAPSHOT_LABEL },
    orderBy: { createdAt: "desc" },
    take: limit
  });

  const emptySnapshot = {
    avgLatency: 0,
    documentScans: 0,
    throughput: 0,
    memoryUsage: 0
  };

  const items = rows.map((row) => {
    let parsed: {
      scanReductionPct?: number;
      throughputGainPct?: number;
      standard?: PerformanceCompareResponse["standard"];
      optimized?: PerformanceCompareResponse["optimized"];
    } = {};

    try {
      parsed = JSON.parse(row.source ?? "{}") as typeof parsed;
    } catch {
      parsed = {};
    }

    return {
      id: row.id,
      createdAt: row.createdAt.toISOString(),
      latencyImprovementPct: row.improvementPct ?? 0,
      scanReductionPct: parsed.scanReductionPct ?? 0,
      throughputGainPct: parsed.throughputGainPct ?? 0,
      standard: parsed.standard ?? emptySnapshot,
      optimized: parsed.optimized ?? emptySnapshot
    };
  });

  return performanceHistoryResponseSchema.parse({ items });
};
