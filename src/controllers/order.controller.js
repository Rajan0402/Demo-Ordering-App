const { Order } = require("../models/order.model");
const { publishToOrderQueue } = require("../services/queue.service");
const {
  PLACE_ORDER,
  ORDER_QUEUE,
  UPDATE_ORDER_STATUS,
} = require("../constants/queues.constants");
const AppError = require("../utils/AppError");

const placeOrder = async (req, res, next) => {
  try {
    const order = await Order.create({ ...req.body, userId: req.userId });

    res
      .status(201)
      .json({ message: "Order placed successfully", orderId: order._id });
  } catch (error) {
    // console.error("Error in placing Order: ", error);
    next(error);
  }
};

const getOrderStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const order = await Order.findOne({
      _id: id,
      userId: req.userId,
    }).select("status udpatedAt");

    if (!order) throw new AppError({ code: 404, message: "Order not found" });

    res.json(order);
  } catch (error) {
    // console.error("Error in getting order status: ", error);
    next(error);
  }
};

const updateOrderStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    await publishToOrderQueue({
      type: UPDATE_ORDER_STATUS,
      payload: { orderId: id, status },
    });

    return res.json({ message: "Order status udpate queued" });
  } catch (error) {
    // console.error("Error in updating order status: ", error);
    next(error);
  }
};

module.exports = { placeOrder, getOrderStatus, updateOrderStatus };
