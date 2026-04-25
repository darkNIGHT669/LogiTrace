import { Request, Response } from "express";
import { getPerformanceComparison } from "../services/performanceService";

export const getPerformanceComparisonHandler = async (
  _req: Request,
  res: Response
): Promise<void> => {
  try {
    const payload = await getPerformanceComparison();
    res.status(200).json(payload);
  } catch (error) {
    res.status(500).json({
      error: "Unable to compute performance benchmark",
      details: error instanceof Error ? error.message : "Unknown error"
    });
  }
};
