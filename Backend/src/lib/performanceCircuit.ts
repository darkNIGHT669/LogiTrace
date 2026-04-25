import { env } from "../config/env";
import { CircuitBreaker } from "./circuitBreaker";

export const performanceCircuitBreaker = new CircuitBreaker({
  failureThreshold: env.circuitFailureThreshold,
  successThreshold: env.circuitSuccessThreshold,
  openMs: env.circuitOpenMs
});
