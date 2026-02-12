const express = require("express");
const router = express.Router();
const loginController = require("../controllers/login.controller");
const { validate } = require("../middlewares/validate");
const { loginSchema } = require("../validators/schemas/user.schema");

router.post("/", validate(loginSchema), loginController.login);

module.exports = router;
