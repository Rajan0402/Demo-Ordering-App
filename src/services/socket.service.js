const { Order } = require("../models/order.model");
const { socketAuth } = require("../middlewares/socketAuth.middleware");
const { logger } = require("../utils/logger");

function attachSocketHandlers(io) {
  io.use(socketAuth);

  io.on("connection", (socket) => {
    logger.info("Socket connected", {
      socketId: socket.id,
      userId: socket.userId,
    });

    socket.on("joinOrder", async (payload, callback) => {
      const data = typeof payload === "string" ? JSON.parse(payload) : payload;
      const { orderId } = data;

      logger.info("Socker Event: joinOrder", {
        sockerId: socket.id,
        payload: data,
      });

      if (!orderId) {
        const err = callback
          ? { success: false, message: "orderId required" }
          : null;
        if (callback) callback(err);
        return;
      }
      try {
        const order = await Order.findById(orderId).select("userId").lean();
        if (!order) {
          if (callback)
            callback({ success: false, message: "Order not found" });
          return;
        }
        const orderUserId = String(order.userId);
        const socketUserId = String(socket.userId);
        if (orderUserId !== socketUserId) {
          if (callback)
            callback({
              success: false,
              message: "Not authorized for this order",
            });
          return;
        }
        socket.join(`order:${orderId}`);
        if (callback) callback({ success: true });
      } catch (err) {
        // console.error("joinOrder error:", err);
        logger.error("joinOrder error:", {
          message: err?.message,
          stack: err?.stack,
        });
        if (callback) callback({ success: false, message: "Server error" });
      }
    });

    socket.on("disconnect", (reason) => {
      logger.warn("Socket disconnected", {
        socketId: socket.id,
        reason,
      });
    });
  });
}

module.exports = { attachSocketHandlers };
