import { Request, Response } from "express";
import { performanceCompareResponseSchema } from "../contracts/performance.schema";
import { CircuitOpenError } from "../lib/circuitBreaker";
import { getPerformanceComparison } from "../services/performanceService";

export const comparePerformance = async (
  _req: Request,
  res: Response
): Promise<void> => {
  try {
    const comparison = await getPerformanceComparison();
    res.status(200).json(performanceCompareResponseSchema.parse(comparison));
  } catch (error) {
    if (error instanceof CircuitOpenError) {
      const retrySec = Math.max(1, Math.ceil(error.retryAfterMs / 1000));
      res.setHeader("Retry-After", String(retrySec));
      res.status(503).json({
        error: "performance_circuit_open",
        retryAfterMs: error.retryAfterMs
      });
      return;
    }
    res.status(500).json({
      error: "Unable to compute performance benchmark",
      details: error instanceof Error ? error.message : "Unknown error"
    });
  }
};
