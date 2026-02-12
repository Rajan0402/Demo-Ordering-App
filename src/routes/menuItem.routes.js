const express = require("express");
const { roleGuard } = require("../middlewares/roleGuard.middleware");
const {
  addMenuItem,
  getMenuItems,
  updateMenuItem,
  removeMenuItem,
} = require("../controllers/menuItem.controller");
const { validate } = require("../middlewares/validate");
const {
  addMenuItemSchema,
  menuItemParamsSchema,
  updateMenuItemSchema,
} = require("../validators/schemas/menuItem.schema");

const router = express.Router({ mergeParams: true });

router
  .route("/")
  .get(getMenuItems)
  .post(validate(addMenuItemSchema), roleGuard("admin"), addMenuItem);

router.use(roleGuard("admin"));

router
  .route("/:menuItemId")
  .put(
    validate(menuItemParamsSchema, "params"),
    validate(updateMenuItemSchema),
    updateMenuItem,
  )
  .delete(removeMenuItem);

module.exports = router;
