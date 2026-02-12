const amqp = require("amqplib");
const { config } = require("./envConfig");
const RABBITMQ_URL = config.rabbitmqUrl;

let connection;
let channel;

const connectRabbitMQ = async (retries = 10, delay = 3000) => {
  try {
    connection = await amqp.connect(RABBITMQ_URL);
    channel = await connection.createChannel();

    channel.on("error", (err) => {
      console.error("❌ RabbitMQ connection error:", err);
    });

    channel.on("close", () => {
      console.warn("RabbitMQ connection closed");
    });

    console.log("✅ RabbitMQ connected");
    return channel;
  } catch (error) {
    console.error("❌ RabbitMQ connection failed", error);

    if (retries === 0) throw error;

    console.log(`⌛️ Retrying in ${delay / 1000}s... (${retries} left)`);

    await new Promise((res) => setTimeout(res, delay));
    return connectRabbitMQ(retries - 1, delay);
  }
};

const getChannel = () => {
  if (!channel)
    console.log("🛠️ RabbitMQ not connected. Call connectRabbitMQ() first.");

  return channel;
};

module.exports = { connectRabbitMQ, getChannel };
