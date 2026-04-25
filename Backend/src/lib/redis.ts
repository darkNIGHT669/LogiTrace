import Redis from "ioredis";
import { env } from "../config/env";

let client: Redis | null | undefined;

/**
 * Lazy singleton; returns null when REDIS_URL is unset (dev / single-node).
 */
export const getRedis = (): Redis | null => {
  if (client === undefined) {
    if (!env.redisUrl) {
      client = null;
    } else {
      client = new Redis(env.redisUrl, {
        maxRetriesPerRequest: 2,
        enableReadyCheck: true,
        lazyConnect: true
      });
      client.on("error", (err) => {
        console.error("[redis] connection error", err.message);
      });
    }
  }
  return client;
};

export const redisGet = async (key: string): Promise<string | null> => {
  const r = getRedis();
  if (!r) {
    return null;
  }
  try {
    if (r.status !== "ready") {
      await r.connect().catch(() => undefined);
    }
    return await r.get(key);
  } catch {
    return null;
  }
};

export const redisSetex = async (
  key: string,
  ttlSeconds: number,
  value: string
): Promise<void> => {
  const r = getRedis();
  if (!r) {
    return;
  }
  try {
    if (r.status !== "ready") {
      await r.connect().catch(() => undefined);
    }
    await r.setex(key, ttlSeconds, value);
  } catch {
    /* ignore cache write failures */
  }
};
