const config = {
  env: process.env.NODE_ENV || "development",
  port: process.env.PORT || 3000,
  jwt_secret: process.env.JWT_SECRET || "jwt_secret",
  mongoUri: process.env.MONGO_URI || "mongodb://localhost:27017/FoodApp",
  rabbitmqUrl: process.env.RABBITMQ_URL || "amqp://localhost:5672",
  redisUrl: process.env.REDIS_URL || "redis://localhost:6379",
};

module.exports = { config };
