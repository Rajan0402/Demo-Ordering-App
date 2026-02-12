const { connectRabbitMQ } = require("../config/rabbitmq");
const { connectRedis } = require("../config/redis");
const { MongoConnect } = require("../config/DbConnect");
const {
  ORDER_QUEUE,
  UPDATE_ORDER_STATUS,
} = require("../constants/queues.constants");
const { Order } = require("../models/order.model");
const { logger } = require("../utils/logger");
const {
  publishOrderStatusUpdated,
} = require("../services/redisPubSub.service");

const udpateOrderStatusWorker = async () => {
  await connectRedis();

  const channel = await connectRabbitMQ();
  await channel.assertQueue(ORDER_QUEUE, { durable: true });

  channel.consume(ORDER_QUEUE, async (msg) => {
    if (!msg) return;

    const event = JSON.parse(msg.content.toString());

    logger.info("Consumed Order status event", {
      eventPayload: event,
      channel: ORDER_QUEUE,
      queue: "RabbitMQ",
    });

    if (event.type === UPDATE_ORDER_STATUS) {
      const { orderId, status } = event.payload;
      await Order.findByIdAndUpdate(orderId, {
        status,
      });
      await publishOrderStatusUpdated(orderId, status);
    }

    channel.ack(msg);
  });
};

MongoConnect();
udpateOrderStatusWorker();
