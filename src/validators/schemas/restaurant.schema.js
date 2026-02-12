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
    "any.invalid": "Invalid restaurant id",
  });

const name = Joi.string().trim().min(2).max(100);

const address = Joi.string().trim().min(3).max(255).allow("", null);

const phone = Joi.string()
  .trim()
  .pattern(/^[\d+\-\s()]{7,20}$/)
  .allow("", null)
  .messages({
    "string.pattern.base": "Invalid phone number format",
  });

const addRestaurantSchema = Joi.object({
  name: name.required(),
  address: address.optional(),
  phone: phone.optional(),
}).strict();

const updateRestaurantSchema = Joi.object({
  name: name.optional(),
  address: address.optional(),
  phone: phone.optional(),
})
  .min(1)
  .messages({
    "object.min": "Provide at least one field to update",
  })
  .strict();

const restaurantIdParamSchema = Joi.object({
  id: objectId.required(),
});

module.exports = {
  addRestaurantSchema,
  updateRestaurantSchema,
  restaurantIdParamSchema,
};
