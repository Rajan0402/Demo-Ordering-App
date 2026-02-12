const { io } = require("../app");
const {
  createRedisSubscriber,
  getRedisClient,
  ORDER_STATUS_CHANNEL,
} = require("../config/redis");
const { logger } = require("../utils/logger");

async function startOrderStatusSubscriber() {
  const subscriber = await createRedisSubscriber();
  await subscriber.subscribe(ORDER_STATUS_CHANNEL, (message) => {
    try {
      const { orderId, status } = JSON.parse(message);
      io.to(`order:${orderId}`).emit("orderStatusUpdate", {
        orderId,
        status,
        updatedAt: new Date().toISOString(),
      });

      logger.info("Received Order status event", {
        orderId,
        status,
        channel: ORDER_STATUS_CHANNEL,
        queue: "Redis",
      });
    } catch (err) {
      logger.error("Order status subscriber error:", {
        err,
      });
    }
  });
}

/** Publish order status update to Redis (used by worker after DB update). */
const publishOrderStatusUpdated = async (orderId, status) => {
  const client = getRedisClient();
  await client.publish(
    ORDER_STATUS_CHANNEL,
    JSON.stringify({ orderId: String(orderId), status }),
  );

  logger.info("Publish Order updated event", {
    orderId,
    status,
    channel: ORDER_STATUS_CHANNEL,
    queue: "Redis",
  });
};

module.exports = { startOrderStatusSubscriber, publishOrderStatusUpdated };
