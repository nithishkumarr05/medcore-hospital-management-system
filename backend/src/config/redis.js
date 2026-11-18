import Redis from 'ioredis';

let redisClient = null;
let isRedisAvailable = false;

export const connectRedis = () => {
  try {
    const redisHost = process.env.REDIS_HOST || '127.0.0.1';
    const redisPort = parseInt(process.env.REDIS_PORT || '6379', 10);

    redisClient = new Redis({
      host: redisHost,
      port: redisPort,
      lazyConnect: true,
      maxRetriesPerRequest: 1,
      connectTimeout: 2000,
      retryStrategy: (times) => {
        if (times > 2) {
          return null; // Stop retrying, switch gracefully to memory fallback
        }
        return Math.min(times * 100, 1000);
      }
    });

    redisClient.on('connect', () => {
      isRedisAvailable = true;
      console.log(`[Cache] Redis connected at ${redisHost}:${redisPort}`);
    });

    redisClient.on('error', (err) => {
      isRedisAvailable = false;
      // Suppress verbose stack traces when local redis server is not yet running
      // console.warn(`[Cache Notice] Redis offline: using high-performance in-memory cache/queue fallback.`);
    });

    redisClient.connect().catch(() => {
      isRedisAvailable = false;
      console.log(`[Cache Info] Redis server offline. Operating in resilient standalone fallback mode.`);
    });

  } catch (error) {
    isRedisAvailable = false;
    console.log(`[Cache Info] In-memory caching active.`);
  }

  return redisClient;
};

// In-memory cache fallback store
const inMemoryCache = new Map();

export const cacheService = {
  get: async (key) => {
    if (isRedisAvailable && redisClient) {
      try {
        const val = await redisClient.get(key);
        return val ? JSON.parse(val) : null;
      } catch (err) {
        return inMemoryCache.get(key) || null;
      }
    }
    return inMemoryCache.get(key) || null;
  },

  set: async (key, value, ttlSeconds = 300) => {
    if (isRedisAvailable && redisClient) {
      try {
        await redisClient.set(key, JSON.stringify(value), 'EX', ttlSeconds);
        return;
      } catch (err) {
        // Fall back to memory
      }
    }
    inMemoryCache.set(key, value);
    setTimeout(() => {
      inMemoryCache.delete(key);
    }, ttlSeconds * 1000);
  },

  del: async (key) => {
    if (isRedisAvailable && redisClient) {
      try {
        await redisClient.del(key);
      } catch (err) {}
    }
    inMemoryCache.delete(key);
  },

  clearPattern: async (pattern) => {
    inMemoryCache.clear();
  }
};

export const getRedisClient = () => redisClient;
export const getRedisStatus = () => isRedisAvailable;
