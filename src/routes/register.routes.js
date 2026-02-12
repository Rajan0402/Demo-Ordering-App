const express = require("express");
const router = express.Router();
const registerController = require("../controllers/register.controller");
const { validate } = require("../middlewares/validate");
const { registerSchema } = require("../validators/schemas/user.schema");

router.post("/", validate(registerSchema), registerController.register);

module.exports = router;
