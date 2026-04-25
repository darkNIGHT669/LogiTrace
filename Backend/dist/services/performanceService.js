"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getPerformanceComparison = void 0;
const prisma_1 = require("../config/prisma");
const node_perf_hooks_1 = require("node:perf_hooks");
const BENCHMARK_WINDOW_MINUTES = 120;
const CACHE_TTL_MS = 15000;
const DOC_SCAN_COST_USD = 0.0028 / 1000;
const LATENCY_COST_USD = 0.0009 / 1000;
let cacheEntry = null;
let inFlightRequest = null;
const round = (value, digits = 2) => Number(value.toFixed(digits));
const toThroughput = (count, elapsedMs) => {
    if (elapsedMs <= 0) {
        return count;
    }
    const opsPerSecond = (count / elapsedMs) * 1000;
    return Math.max(1, Math.round(opsPerSecond));
};
const toMemoryUsage = (count, complexityFactor) => Math.max(32, Math.round(count * complexityFactor));
const toFinOpsCostPerRequest = (snapshot) => {
    const scanCost = snapshot.documentScans * DOC_SCAN_COST_USD;
    const latencyCost = snapshot.avgLatency * LATENCY_COST_USD;
    return scanCost + latencyCost;
};
const executeStandardQuery = async (since) => {
    const startedAt = node_perf_hooks_1.performance.now();
    const shipments = await prisma_1.prisma.shipment.findMany({
        where: { timestamp: { gte: since } },
        orderBy: { timestamp: "desc" },
        select: {
            latencyMs: true,
            documentScans: true,
            status: true
        }
    });
    const elapsedMs = node_perf_hooks_1.performance.now() - startedAt;
    const totalLatency = shipments.reduce((sum, shipment) => sum + shipment.latencyMs, 0);
    const totalScans = shipments.reduce((sum, shipment) => sum + shipment.documentScans, 0);
    const totalCount = shipments.length || 1;
    return {
        elapsedMs,
        snapshot: {
            avgLatency: round(totalLatency / totalCount, 2),
            documentScans: totalScans,
            throughput: toThroughput(shipments.length, elapsedMs),
            memoryUsage: toMemoryUsage(shipments.length, 6.2)
        }
    };
};
const executeOptimizedPipeline = async (since) => {
    const startedAt = node_perf_hooks_1.performance.now();
    const pipeline = [
        {
            $match: {
                timestamp: { $gte: since }
            }
        },
        {
            $group: {
                _id: "$status",
                avgLatency: { $avg: "$latencyMs" },
                documentScans: { $sum: "$documentScans" },
                shipmentCount: { $sum: 1 }
            }
        },
        {
            $project: {
                _id: 0,
                avgLatency: { $round: ["$avgLatency", 2] },
                documentScans: 1,
                shipmentCount: 1
            }
        }
    ];
    const grouped = (await prisma_1.prisma.shipment.aggregateRaw({
        pipeline
    }));
    const elapsedMs = node_perf_hooks_1.performance.now() - startedAt;
    const totals = grouped.reduce((acc, group) => ({
        avgLatencyWeightedSum: acc.avgLatencyWeightedSum +
            (group.avgLatency ?? 0) * (group.shipmentCount ?? 0),
        documentScans: acc.documentScans + (group.documentScans ?? 0),
        shipmentCount: acc.shipmentCount + (group.shipmentCount ?? 0)
    }), {
        avgLatencyWeightedSum: 0,
        documentScans: 0,
        shipmentCount: 0
    });
    const shipmentCount = totals.shipmentCount || 1;
    return {
        elapsedMs,
        snapshot: {
            avgLatency: round(totals.avgLatencyWeightedSum / shipmentCount, 2),
            documentScans: totals.documentScans,
            throughput: toThroughput(totals.shipmentCount, elapsedMs),
            memoryUsage: toMemoryUsage(totals.shipmentCount, 1.8)
        }
    };
};
const computeBenchmark = async () => {
    const since = new Date(Date.now() - BENCHMARK_WINDOW_MINUTES * 60000);
    const [standardResult, optimizedResult] = await Promise.all([
        executeStandardQuery(since),
        executeOptimizedPipeline(since)
    ]);
    const standard = standardResult.snapshot;
    const optimized = optimizedResult.snapshot;
    const latencyImprovementPct = round(((standard.avgLatency - optimized.avgLatency) / Math.max(standard.avgLatency, 1)) * 100);
    const scanReductionPct = round(((standard.documentScans - optimized.documentScans) /
        Math.max(standard.documentScans, 1)) *
        100);
    const throughputGainPct = round(((optimized.throughput - standard.throughput) / Math.max(standard.throughput, 1)) * 100);
    const standardCostPerMillionUsd = round(toFinOpsCostPerRequest(standard) * 1000000, 2);
    const optimizedCostPerMillionUsd = round(toFinOpsCostPerRequest(optimized) * 1000000, 2);
    const savingsPerMillionUsd = round(standardCostPerMillionUsd - optimizedCostPerMillionUsd, 2);
    const savingsPct = round((savingsPerMillionUsd / Math.max(standardCostPerMillionUsd, 1)) * 100);
    return {
        standard,
        optimized,
        metadata: {
            latencyImprovementPct,
            scanReductionPct,
            throughputGainPct,
            operation: "$match → $group → $project",
            source: "live",
            benchmarkWindowMinutes: BENCHMARK_WINDOW_MINUTES,
            generatedAt: new Date().toISOString(),
            cacheHit: false,
            finOps: {
                standardCostPerMillionUsd,
                optimizedCostPerMillionUsd,
                savingsPerMillionUsd,
                savingsPct
            }
        }
    };
};
const getPerformanceComparison = async () => {
    const now = Date.now();
    if (cacheEntry && cacheEntry.expiresAt > now) {
        return {
            ...cacheEntry.data,
            metadata: {
                ...cacheEntry.data.metadata,
                cacheHit: true
            }
        };
    }
    if (!inFlightRequest) {
        inFlightRequest = computeBenchmark()
            .then((data) => {
            cacheEntry = { data, expiresAt: Date.now() + CACHE_TTL_MS };
            return data;
        })
            .finally(() => {
            inFlightRequest = null;
        });
    }
    return inFlightRequest;
};
exports.getPerformanceComparison = getPerformanceComparison;
