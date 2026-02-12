const { getChannel } = require("../config/rabbitmq");
const { ORDER_QUEUE } = require("../constants/queues.constants");
const AppError = require("../utils/AppError");
const { logger } = require("../utils/logger");

/*
message: { 
    type: message_type,
    payload: {orderId: ..., status: "Accepted"}
}
*/

const publishToOrderQueue = async (message) => {
  try {
    const channel = await getChannel();
    await channel.assertQueue(ORDER_QUEUE, { durable: true });

    const payload =
      typeof message === "string" ? message : JSON.stringify(message);
    channel.sendToQueue(ORDER_QUEUE, Buffer.from(payload), {
      persistent: true,
    });

    logger.info("Published Order status Event", {
      payload: message,
      channel: ORDER_QUEUE,
      queue: "RabbitMQ",
    });

    return;
  } catch (error) {
    throw new AppError({
      code: 503,
      message: "Failed to publish order event",
      details: error.message,
    });
  }
};

module.exports = { publishToOrderQueue };
