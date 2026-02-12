const { MenuItem } = require("../models/menuItem.model");
const { Restaurant } = require("../models/restaurant.model");
const {
  get,
  set,
  invalidate,
  cacheKeys,
} = require("../services/cache.service");
const AppError = require("../utils/AppError");

const addMenuItem = async (req, res, next) => {
  try {
    const { restaurantId } = req.params;
    const { name, price, description, isAvailable } = req.body || {};

    if (!restaurantId) {
      throw new AppError({
        code: 400,
        message: "Restaurant id is required in the URL",
      });
    }

    const restaurant = await Restaurant.findById(restaurantId);
    if (!restaurant) {
      throw new AppError({ code: 400, message: "Restaurant not found" });
    }

    if (typeof name !== "string" || name.trim().length === 0) {
      throw new AppError({ code: 400, message: "Menu item name is required" });
    }

    const parsedPrice = Number(price);
    if (!Number.isFinite(parsedPrice) || parsedPrice <= 0) {
      throw new AppError({
        code: 400,
        message: "Menu item price must be a positive number",
      });
    }

    const menuItemPayload = {
      name: name.trim(),
      price: parsedPrice,
      restaurant: restaurantId,
    };

    if (typeof description === "string" && description.trim().length > 0) {
      menuItemPayload.description = description.trim();
    }

    if (typeof isAvailable === "boolean") {
      menuItemPayload.isAvailable = isAvailable;
    }

    const menuItem = await MenuItem.create(menuItemPayload);
    await invalidate(cacheKeys.menuItem.byRestaurantId(restaurantId));

    return res.status(201).json({
      message: "Menu item added",
      menuItem,
    });
  } catch (error) {
    if (error?.name === "CastError") {
      next({ code: 400, message: "Invalid restaurant id" });
    }
    // console.error("Error adding menu item:", error);
    next(error);
  }
};

const getMenuItems = async (req, res, next) => {
  try {
    const { restaurantId } = req.params;

    if (!restaurantId) {
      throw new AppError({
        code: 400,
        message: "Restaurant id is required in the URL",
      });
    }

    const restaurant = await Restaurant.findById(restaurantId);
    if (!restaurant) {
      throw new AppError({
        code: 404,
        message: "Restaurant not found",
      });
    }

    const key = cacheKeys.menuItem.byRestaurantId(restaurantId);
    const cached = await get(key);
    if (cached !== null) {
      return res.status(200).json({
        restaurantId,
        menuItems: cached,
      });
    }

    const menuItems = await MenuItem.find({ restaurant: restaurantId }).lean();
    await set(key, menuItems);

    return res.status(200).json({
      restaurantId,
      menuItems,
    });
  } catch (error) {
    if (error?.name === "CastError") {
      next({ code: 400, message: "Invalid restaurant id" });
    }
    // console.error("Error fetching menu items:", error);
    next(error);
  }
};

const updateMenuItem = async (req, res, next) => {
  try {
    const { restaurantId, menuItemId } = req.params;
    const body = req.body || {};

    if (!restaurantId) {
      throw new AppError({
        code: 400,
        message: "Restaurant id is required in the URL",
      });
    }

    if (!menuItemId) {
      throw new AppError({
        code: 400,
        message: "Menu item id is required in the URL",
      });
    }

    const restaurant = await Restaurant.findById(restaurantId);
    if (!restaurant) {
      throw new AppError({
        code: 404,
        message: "Restaurant not found",
      });
    }

    const allowedFields = ["name", "price", "description", "isAvailable"];
    const updates = {};

    for (const key of allowedFields) {
      if (Object.prototype.hasOwnProperty.call(body, key)) {
        let value = body[key];

        if (key === "name") {
          if (value === null || value === "") {
            throw new AppError({
              code: 400,
              message: "Menu item name cannot be empty",
            });
          }
          if (typeof value === "string") {
            value = value.trim();
          }
        }

        if (key === "price") {
          const parsedPrice = Number(value);
          if (!Number.isFinite(parsedPrice) || parsedPrice <= 0) {
            throw new AppError({
              code: 400,
              message: "Menu item price must be a positive number",
            });
          }
          value = parsedPrice;
        }

        if (key === "description" && typeof value === "string") {
          value = value.trim();
        }

        updates[key] = value;
      }
    }

    if (Object.keys(updates).length === 0) {
      throw new AppError({
        code: 400,
        message:
          "No updatable fields provided. Use one of: name, price, description, isAvailable",
      });
    }

    const menuItem = await MenuItem.findOneAndUpdate(
      { _id: menuItemId, restaurant: restaurantId },
      { $set: updates },
      { new: true, runValidators: true },
    );

    if (!menuItem) {
      throw new AppError({
        code: 400,
        message: "Menu item not found",
      });
    }

    await invalidate(cacheKeys.menuItem.byRestaurantId(restaurantId));

    return res.status(200).json({
      message: "Menu item updated",
      menuItem,
    });
  } catch (error) {
    if (error?.name === "CastError") {
      next({ code: 400, message: "Invalid restaurant or menu item id" });
    }
    // console.error("Error updating menu item:", error);
    next(error);
  }
};

const removeMenuItem = async (req, res, next) => {
  try {
    const { restaurantId, menuItemId } = req.params;

    if (!restaurantId) {
      throw new AppError({
        code: 400,
        message: "Restaurant id is required in the URL",
      });
    }

    if (!menuItemId) {
      throw new AppError({
        code: 400,
        message: "Menu item id is required in the URL",
      });
    }

    const restaurant = await Restaurant.findById(restaurantId);
    if (!restaurant) {
      throw new AppError({
        code: 404,
        message: "Restaurant not found",
      });
    }

    const menuItem = await MenuItem.findOneAndDelete({
      _id: menuItemId,
      restaurant: restaurantId,
    });

    if (!menuItem) {
      throw new AppError({
        code: 400,
        message: "Menu item not found",
      });
    }

    await invalidate(cacheKeys.menuItem.byRestaurantId(restaurantId));

    return res.status(200).json({
      message: "Menu item removed",
      menuItem,
    });
  } catch (error) {
    if (error?.name === "CastError") {
      next({ code: 400, message: "Invalid restaurant or menu item id" });
    }
    // console.error("Error removing menu item:", error);
    next(error);
  }
};

module.exports = { addMenuItem, getMenuItems, updateMenuItem, removeMenuItem };
