import { Router } from "express";
import { z } from "zod";
import {
  performanceCompareResponseSchema,
  performanceHistoryResponseSchema
} from "../contracts/performance.schema";
import { CircuitOpenError } from "../lib/circuitBreaker";
import { getPerformanceHistory } from "../services/benchmarkHistoryService";
import { getPerformanceComparison } from "../services/performanceService";

const performanceRoutes = Router();

const historyQuerySchema = z
  .object({
    limit: z.coerce.number().int().min(1).max(96).optional()
  })
  .strict();

performanceRoutes.get("/compare", async (_req, res) => {
  try {
    const response = await getPerformanceComparison();
    res.status(200).json(performanceCompareResponseSchema.parse(response));
  } catch (error) {
    if (error instanceof CircuitOpenError) {
      const retrySec = Math.max(1, Math.ceil(error.retryAfterMs / 1000));
      res.setHeader("Retry-After", String(retrySec));
      res.status(503).json({
        error: "performance_circuit_open",
        message: "MongoDB benchmark path is temporarily isolated due to consecutive failures.",
        retryAfterMs: error.retryAfterMs
      });
      return;
    }

    if (error instanceof z.ZodError) {
      res.status(422).json({ error: "response_validation_failed", details: error.flatten() });
      return;
    }

    res.status(500).json({
      error: "Unable to compute performance benchmark",
      details: error instanceof Error ? error.message : "Unknown error"
    });
  }
});

performanceRoutes.get("/history", async (req, res) => {
  try {
    const query = historyQuerySchema.parse(req.query);
    const history = await getPerformanceHistory(query.limit ?? 24);
    res.status(200).json(performanceHistoryResponseSchema.parse(history));
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ error: "invalid_query", details: error.flatten() });
      return;
    }
    res.status(500).json({
      error: "Unable to load benchmark history",
      details: error instanceof Error ? error.message : "Unknown error"
    });
  }
});

export {
  performanceRoutes,
  performanceCompareResponseSchema as compareResponseSchema
};
