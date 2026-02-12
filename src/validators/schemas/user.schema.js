const Joi = require("joi");

// Reusable fields
const name = Joi.string().trim().min(2).max(50).required();

const email = Joi.string()
  .email({ tlds: { allow: false } })
  .lowercase()
  .required();

const password = Joi.string()
  .min(6)
  .max(128)
  .pattern(/^(?=.*[A-Za-z])(?=.*\d).+$/)
  .required()
  .messages({
    "string.pattern.base":
      "Password must contain at least one letter and one number",
  });

const roles = Joi.array()
  .items(Joi.string().valid("admin", "customer"))
  .default(["customer"]);

const registerSchema = Joi.object({
  name,
  email,
  password,
  roles: roles.optional(),
});

const loginSchema = Joi.object({
  email,
  password,
});

module.exports = {
  registerSchema,
  loginSchema,
};
