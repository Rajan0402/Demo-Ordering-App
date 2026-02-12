const express = require("express");
const router = express.Router();
// const {roleGuard} = require("../middlewares/roleGuard")

const userController = require("../controllers/user.controller");

// router.use(roleGuard('customer'))

router.get("/", userController.user);

module.exports = router;
