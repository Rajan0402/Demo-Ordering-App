const express = require("express");
const router = express.Router();
const {
  placeOrder,
  getOrderStatus,
  updateOrderStatus,
} = require("../controllers/order.controller");
const { roleGuard } = require("../middlewares/roleGuard.middleware");
const { validate } = require("../middlewares/validate");
const {
  placeOrderSchema,
  orderIdParamSchema,
  updateOrderStatusSchema,
} = require("../validators/schemas/order.schema");

router
  .route("/")
  .post(validate(placeOrderSchema), roleGuard("customer"), placeOrder);

router
  .route("/:id")
  .get(validate(orderIdParamSchema), roleGuard("customer"), getOrderStatus)
  .put(
    validate(orderIdParamSchema, "params"),
    validate(updateOrderStatusSchema),
    roleGuard("admin"),
    updateOrderStatus,
  );

module.exports = router;
