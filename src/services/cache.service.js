const { getRedisClient } = require("../config/redis");
const { logger } = require("../utils/logger");

const DEFAULT_TTL_SECONDS = 600; // 10 minutes

const cacheKeys = {
  restaurant: {
    listings: () => "restaurant:listings",
    byId: (id) => `restaurant:${id}`,
    menuByRestaurantId: (restaurantId) => `restaurant:${restaurantId}:menu`,
  },
  menuItem: {
    byId: (id) => `menuItem:${id}`,
    byRestaurantId: (restaurantId) => `menuItem:restaurant:${restaurantId}`,
  },
};

const DEFAULT_TTL_BY_PREFIX = {
  restaurant: 600,
  menuItem: 600,
};

function getDefaultTtlForKey(key) {
  const prefix = key.split(":")[0];
  return DEFAULT_TTL_BY_PREFIX[prefix] ?? DEFAULT_TTL_SECONDS;
}

const get = async (key) => {
  try {
    const client = getRedisClient();
    const data = await client.get(key);
    if (!data) return null;
    return JSON.parse(data);
  } catch (error) {
    // console.error("Cache get error:", error?.message);
    logger.error("Cache get error:", {
      message: error?.message,
    });
    return null;
  }
};

const set = async (key, data, ttlSeconds) => {
  try {
    const client = getRedisClient();
    const ttl = ttlSeconds ?? getDefaultTtlForKey(key);
    const payload = typeof data === "string" ? data : JSON.stringify(data);
    await client.setEx(key, ttl, payload);
    return true;
  } catch (error) {
    // console.error("Cache set error:", error?.message);
    logger.error("Cache set error:", {
      message: error?.message,
    });
    return false;
  }
};

const invalidate = async (key) => {
  try {
    const client = getRedisClient();
    await client.del(key);
    return true;
  } catch (error) {
    // console.error("Cache invalidate error:", error?.message);
    logger.error("Cache invalidate error:", {
      message: error?.message,
    });
    return false;
  }
};

module.exports = {
  get,
  set,
  invalidate,
  cacheKeys,
  DEFAULT_TTL_SECONDS,
};
