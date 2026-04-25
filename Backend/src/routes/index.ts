import { Router } from "express";
import { env } from "../config/env";
import { performanceCircuitBreaker } from "../lib/performanceCircuit";
import { getRedis } from "../lib/redis";
import { performanceRoutes } from "./performance";
import { shipmentsRoutes } from "./shipmentsRoutes";

const apiRoutes = Router();

apiRoutes.get("/health", (req, res) => {
  const deep = req.query.deep === "1" || req.query.deep === "true";
  if (deep) {
    res.status(200).json({
      status: "active",
      timestamp: new Date().toISOString(),
      performanceCircuit: performanceCircuitBreaker.getState(),
      redis: env.redisUrl ? (getRedis() ? "enabled" : "misconfigured") : "disabled",
      finOpsTuning: {
        readUnitUsd: env.finOpsReadUnitUsd,
        latencyUnitUsd: env.finOpsLatencyUnitUsd
      }
    });
    return;
  }

  res.status(200).json({ status: "active", timestamp: new Date().toISOString() });
});

apiRoutes.use("/performance", performanceRoutes);
apiRoutes.use("/shipments", shipmentsRoutes);

export { apiRoutes };
