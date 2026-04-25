"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.compareResponseSchema = exports.performanceRoutes = void 0;
const express_1 = require("express");
const zod_1 = require("zod");
const performanceService_1 = require("../services/performanceService");
const performanceSnapshotSchema = zod_1.z
    .object({
    avgLatency: zod_1.z.number(),
    documentScans: zod_1.z.number(),
    throughput: zod_1.z.number(),
    memoryUsage: zod_1.z.number()
})
    .strict();
const compareResponseSchema = zod_1.z
    .object({
    standard: performanceSnapshotSchema,
    optimized: performanceSnapshotSchema,
    metadata: zod_1.z
        .object({
        latencyImprovementPct: zod_1.z.number(),
        scanReductionPct: zod_1.z.number(),
        throughputGainPct: zod_1.z.number(),
        operation: zod_1.z.string(),
        source: zod_1.z.enum(["live", "simulation"]),
        benchmarkWindowMinutes: zod_1.z.number().int().positive(),
        generatedAt: zod_1.z.string().datetime(),
        cacheHit: zod_1.z.boolean(),
        finOps: zod_1.z
            .object({
            standardCostPerMillionUsd: zod_1.z.number(),
            optimizedCostPerMillionUsd: zod_1.z.number(),
            savingsPerMillionUsd: zod_1.z.number(),
            savingsPct: zod_1.z.number()
        })
            .strict()
    })
        .strict()
})
    .strict();
exports.compareResponseSchema = compareResponseSchema;
const performanceRoutes = (0, express_1.Router)();
exports.performanceRoutes = performanceRoutes;
performanceRoutes.get("/compare", async (req, res) => {
    try {
        const response = await (0, performanceService_1.getPerformanceComparison)();
        res.status(200).json(compareResponseSchema.parse(response));
    }
    catch (error) {
        res.status(500).json({
            error: "Unable to compute performance benchmark",
            details: error instanceof Error ? error.message : "Unknown error"
        });
    }
});
