import Redis from 'ioredis';
import { env } from './env';

/**
 * Redis client with transparent in-memory TTL fallback so local development
 * and CI tests operate smoothly even without an external Redis container.
 */
interface MemoryEntry {
  value: string;
  expiresAt: number;
}

const memoryStore = new Map<string, MemoryEntry>();
let redisClient: Redis | null = null;
let redisAvailable = false;

export function initRedis(): void {
  if (!env.REDIS_URL) return;
  try {
    redisClient = new Redis(env.REDIS_URL, {
      lazyConnect: true,
      maxRetriesPerRequest: 1,
      retryStrategy: () => null,
    });
    redisClient.on('ready', () => {
      redisAvailable = true;
    });
    redisClient.on('error', () => {
      redisAvailable = false;
    });
    redisClient.connect().catch(() => {
      redisAvailable = false;
    });
  } catch {
    redisAvailable = false;
  }
}

export async function cacheGet(key: string): Promise<string | null> {
  if (redisClient && redisAvailable) {
    try {
      return await redisClient.get(key);
    } catch {
      redisAvailable = false;
    }
  }
  const entry = memoryStore.get(key);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    memoryStore.delete(key);
    return null;
  }
  return entry.value;
}

export async function cacheSet(key: string, value: string, ttlSeconds: number): Promise<void> {
  if (redisClient && redisAvailable) {
    try {
      await redisClient.set(key, value, 'EX', ttlSeconds);
      return;
    } catch {
      redisAvailable = false;
    }
  }
  memoryStore.set(key, { value, expiresAt: Date.now() + ttlSeconds * 1000 });
}

export async function cacheDel(key: string): Promise<void> {
  if (redisClient && redisAvailable) {
    try {
      await redisClient.del(key);
    } catch {
      redisAvailable = false;
    }
  }
  memoryStore.delete(key);
}

export function isRedisConnected(): boolean {
  return redisAvailable;
}
