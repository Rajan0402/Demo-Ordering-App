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

const name = Joi.string().trim().min(2).max(100);

const price = Joi.number().positive().precision(2).messages({
  "number.base": "Price must be a number",
  "number.positive": "Price must be a positive number",
});

const description = Joi.string().trim().max(500).allow("", null);

const isAvailable = Joi.boolean();

const addMenuItemSchema = Joi.object({
  name: name.required(),
  price: price.required(),
  description: description.optional(),
  isAvailable: isAvailable.optional(),
}).strict();

const updateMenuItemSchema = Joi.object({
  name: name.optional(),
  price: price.optional(),
  description: description.optional(),
  isAvailable: isAvailable.optional(),
})
  .min(1)
  .messages({
    "object.min": "Provide at least one field to update",
  })
  .strict();

const menuItemParamsSchema = Joi.object({
  restaurantId: objectId.required(),
  menuItemId: objectId.optional(),
});

module.exports = {
  addMenuItemSchema,
  updateMenuItemSchema,
  menuItemParamsSchema,
};
