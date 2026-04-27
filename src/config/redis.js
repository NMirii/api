// Redis client with graceful fallback to in-memory cache
// Works on Vercel without requiring a Redis server

const memoryStore = new Map();
let redisClient = null;
let useMemory = true;

// Try connecting to Redis if URL is provided
if (process.env.REDIS_URL) {
  try {
    const { createClient } = require('redis');
    redisClient = createClient({ url: process.env.REDIS_URL });
    redisClient.on('error', (err) => console.error('Redis error:', err));
    redisClient.connect().then(() => {
      console.log('Redis connected');
      useMemory = false;
    }).catch((err) => {
      console.error('Redis connection failed, using in-memory cache:', err.message);
    });
  } catch (err) {
    console.error('Redis init failed, using in-memory cache');
  }
} else {
  console.log('No REDIS_URL set, using in-memory cache');
}

// Unified cache interface
const cacheClient = {
  async get(key) {
    if (useMemory) {
      const item = memoryStore.get(key);
      if (!item) return null;
      if (item.exp && item.exp < Date.now()) {
        memoryStore.delete(key);
        return null;
      }
      return item.val;
    }
    try { return await redisClient.get(key); } catch { return null; }
  },

  async setEx(key, ttl, value) {
    if (useMemory) {
      memoryStore.set(key, { val: value, exp: Date.now() + ttl * 1000 });
      return;
    }
    try { await redisClient.setEx(key, ttl, value); } catch {}
  },

  async del(keys) {
    const arr = Array.isArray(keys) ? keys : [keys];
    if (useMemory) {
      arr.forEach((k) => memoryStore.delete(k));
      return;
    }
    try { if (arr.length) await redisClient.del(arr); } catch {}
  },

  async keys(pattern) {
    if (useMemory) {
      const regex = new RegExp(
        '^' + pattern.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*').replace(/\?/g, '.') + '$'
      );
      return [...memoryStore.keys()].filter((k) => regex.test(k));
    }
    try { return await redisClient.keys(pattern); } catch { return []; }
  },
};

module.exports = cacheClient;