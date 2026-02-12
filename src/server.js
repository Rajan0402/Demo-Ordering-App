const { config } = require("./config/envConfig");
const { MongoConnect } = require("./config/DbConnect");
const { connectRedis } = require("./config/redis");
const { connectRabbitMQ } = require("./config/rabbitmq");
const { seedAdminUser } = require("./seeds/admin.seed");
const { server } = require("./app");
const {
  startOrderStatusSubscriber,
} = require("./services/redisPubSub.service");

async function bootstrap() {
  try {
    console.log("🚀 Starting server...");

    await MongoConnect();
    await connectRedis();
    await connectRabbitMQ();

    await seedAdminUser();

    startOrderStatusSubscriber().catch((err) => {
      console.error("❌ Failed to start order status Redis subscriber:", err);
    });

    server.listen(config.port, () => {
      console.log(`✅ Server is running on port ${config.port}`);
    });
  } catch (err) {
    console.error("❌ Failed to bootstrap application:", err);
    process.exit(1);
  }
}

bootstrap();
