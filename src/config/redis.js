const redis = require("redis");
const { config } = require("../config/envConfig");
const { logger } = require("../utils/logger");

const REDIS_URL = config.redisUrl;
const ORDER_STATUS_CHANNEL = "order:status:updated";

let redisClient;
const connectRedis = async () => {
  redisClient = redis.createClient({
    url: REDIS_URL,
  });
  redisClient.on("error", (error) => {
    logger.error(`Error in redis client : ${error}`);
    // console.error(`Error in redis client : ${error}`)
  });
  await redisClient.connect();
  console.log("✅ Redis connected");

  return redisClient;
};

const getRedisClient = () => {
  if (!redisClient) {
    throw new Error("Redis client not initialized. Call connectRedis() first.");
  }

  return redisClient;
};

/** Create a dedicated Redis client for Pub/Sub subscription (API server). */
const createRedisSubscriber = async () => {
  const subscriber = redis.createClient({
    url: REDIS_URL,
  });
  subscriber.on("error", (err) => {
    logger.error(`Error in redis subscriber: ${err}`);
    // console.error(`Error in redis subscriber: ${err}`)
  });
  await subscriber.connect();
  return subscriber;
};

module.exports = {
  connectRedis,
  getRedisClient,
  createRedisSubscriber,
  ORDER_STATUS_CHANNEL,
};
