const { Redis } = require("ioredis");

let isRedisConnected = false;

const redis = new Redis(process.env.REDIS_URL || "redis://127.0.0.1:6379", {
  maxRetriesPerRequest: 1,
  enableRedisCheck: true,
  retryStrategy(times) {
    // Retry connection up to 3 times, then back off without crashing
    if (times > 3) {
      return null;
    }
    return Math.min(times * 100, 1000);
  },
});

redis.on("connect", () => {
  isRedisConnected = true;
  console.log("Redis connected successfully");
});

redis.on("error", () => {
  isRedisConnected = false;
  console.warn(
    "Redis offline or unreachable, falling back to direct DB queries.",
  );
});

module.exports = { redis, getIsRedisConnected: () => isRedisConnected };
