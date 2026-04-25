import {
  performanceCompareResponseSchema,
  performanceHistoryResponseSchema,
  type PerformanceCompareResponse,
  type PerformanceHistoryResponse
} from "@/types/performance";
import {
  liveShipmentsResponseSchema,
  type LiveShipmentsResponse
} from "@/types/shipments";
import { z } from "zod";

const API_BASE_URL = "/api";
const REQUEST_TIMEOUT_MS = 2500;
const PERFORMANCE_TIMEOUT_MS = 12_000;
const CIRCUIT_FAILURE_THRESHOLD = 3;
const CIRCUIT_OPEN_MS = 15000;

type CircuitState = {
  failures: number;
  openedAt: number | null;
};

const circuitByPath = new Map<string, CircuitState>();

const getCircuitState = (path: string): CircuitState => {
  const existing = circuitByPath.get(path);
  if (existing) {
    return existing;
  }

  const initial: CircuitState = { failures: 0, openedAt: null };
  circuitByPath.set(path, initial);
  return initial;
};

const isCircuitOpen = (state: CircuitState): boolean => {
  if (!state.openedAt) {
    return false;
  }

  if (Date.now() - state.openedAt > CIRCUIT_OPEN_MS) {
    state.openedAt = null;
    state.failures = 0;
    return false;
  }

  return true;
};

const apiFetch = async <TSchema extends z.ZodTypeAny>(
  path: string,
  schema: TSchema,
  init?: RequestInit,
  timeoutMs: number = REQUEST_TIMEOUT_MS
): Promise<z.infer<TSchema>> => {
  const circuit = getCircuitState(path);
  if (isCircuitOpen(circuit)) {
    throw new Error(`Circuit open for ${path}. Retrying shortly.`);
  }

  const controller = new AbortController();
  const timeoutId = globalThis.setTimeout(() => controller.abort(), timeoutMs);
  const onAbortFromParent = () => controller.abort();
  init?.signal?.addEventListener("abort", onAbortFromParent);

  try {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      ...init,
      signal: controller.signal,
      headers: {
        "Content-Type": "application/json",
        ...(init?.headers ?? {})
      }
    });

    if (!response.ok) {
      throw new Error(`API request failed: ${response.status}`);
    }

    const parsed = schema.parse(await response.json());
    circuit.failures = 0;
    circuit.openedAt = null;
    return parsed;
  } catch (error) {
    circuit.failures += 1;
    if (circuit.failures >= CIRCUIT_FAILURE_THRESHOLD) {
      circuit.openedAt = Date.now();
    }

    if (error instanceof DOMException && error.name === "AbortError") {
      throw new Error(`Request timeout after ${timeoutMs}ms for ${path}`);
    }

    throw error;
  } finally {
    globalThis.clearTimeout(timeoutId);
    init?.signal?.removeEventListener("abort", onAbortFromParent);
  }
};

export const getPerformanceComparison = async (): Promise<PerformanceCompareResponse> =>
  apiFetch(
    "/performance/compare",
    performanceCompareResponseSchema,
    {
      cache: "no-store"
    },
    PERFORMANCE_TIMEOUT_MS
  );

export const getLiveShipments = async (): Promise<LiveShipmentsResponse> =>
  apiFetch("/shipments/live", liveShipmentsResponseSchema, {
    cache: "no-store"
  });

export const getPerformanceHistory = async (): Promise<PerformanceHistoryResponse> =>
  apiFetch("/performance/history", performanceHistoryResponseSchema, {
    cache: "no-store"
  });
