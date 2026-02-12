const express = require("express");
const router = express.Router();
const restaurantController = require("../controllers/restaurant.controller");
const { roleGuard } = require("../middlewares/roleGuard.middleware");
const menuItemRouter = require("./menuItem.routes");
const { validate } = require("../middlewares/validate");
const {
  addRestaurantSchema,
  updateRestaurantSchema,
  restaurantIdParamSchema,
} = require("../validators/schemas/restaurant.schema");

router.use("/:restaurantId/menu", menuItemRouter);

router
  .route("/")
  .get(restaurantController.getRestaurants)
  .post(
    validate(addRestaurantSchema),
    roleGuard("admin"),
    restaurantController.addRestaurant,
  );

router.use(roleGuard(["admin", "hotel_stff"]));

router
  .route("/:id")
  .put(
    validate(restaurantIdParamSchema, "params"),
    validate(updateRestaurantSchema),
    restaurantController.updateRestaurant,
  )
  .delete(
    validate(restaurantIdParamSchema),
    restaurantController.removeRestaurant,
  );

module.exports = router;
