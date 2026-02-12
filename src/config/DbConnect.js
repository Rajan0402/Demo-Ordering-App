const mongoose = require("mongoose");
const { config } = require("./envConfig");

async function MongoConnect() {
  await mongoose
    .connect(config.mongoUri)
    .then(() => {
      console.log("✅ MongoDB connected");
    })
    .catch((err) => {
      console.error("❌ Error connecting to MongoDB:", err);
    });
}

module.exports = { MongoConnect };
