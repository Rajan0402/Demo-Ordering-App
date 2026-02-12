const Joi = require("joi");
const mongoose = require("mongoose");

const objectId = Joi.string()
  .custom((value, helpers) => {
    if (!mongoose.Types.ObjectId.isValid(value)) {
      return helpers.error("any.invalid");
    }
    return value;
  }, "ObjectId validation")
  .messages({
    "any.invalid": "Invalid id",
  });

const ORDER_STATUSES = [
  "Pending",
  "Accepted",
  "Preparing",
  "Out for delivery",
  "Delivered",
];

const orderItemSchema = Joi.object({
  menuItemId: objectId.required(),
  quantity: Joi.number().integer().positive().required(),
  price: Joi.number().positive().precision(2).required(),
});

const placeOrderSchema = Joi.object({
  restaurantId: objectId.required(),
  items: Joi.array().items(orderItemSchema).min(1).required(),
  totalPrice: Joi.number().positive().precision(2).required(),
}).strict();

const orderIdParamSchema = Joi.object({
  id: objectId.required(),
});

const updateOrderStatusSchema = Joi.object({
  status: Joi.string()
    .valid(...ORDER_STATUSES)
    .required(),
}).strict();

module.exports = {
  placeOrderSchema,
  orderIdParamSchema,
  updateOrderStatusSchema,
};
