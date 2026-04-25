import dotenv from "dotenv";

dotenv.config();

const int = (value: string | undefined, fallback: number): number => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
};

export const env = {
  port: Number(process.env.PORT ?? 4000),
  databaseUrl: process.env.DATABASE_URL ?? "",
  redisUrl: process.env.REDIS_URL?.trim() || "",
  circuitFailureThreshold: int(process.env.CIRCUIT_FAILURE_THRESHOLD, 3),
  circuitSuccessThreshold: int(process.env.CIRCUIT_SUCCESS_THRESHOLD, 2),
  circuitOpenMs: int(process.env.CIRCUIT_OPEN_MS, 20_000),
  /** FinOps proxy: USD per 1k logical document reads (tunable) */
  finOpsReadUnitUsd: Number(process.env.FINOPS_READ_UNIT_USD ?? 0.0028) / 1000,
  /** FinOps proxy: USD per ms of wall latency attributed to compute */
  finOpsLatencyUnitUsd: Number(process.env.FINOPS_LATENCY_UNIT_USD ?? 0.0009) / 1000
};

if (!env.databaseUrl) {
  throw new Error("DATABASE_URL is required. Add it to your .env file.");
}
