const { Restaurant } = require("../models/restaurant.model");
const {
  get,
  set,
  invalidate,
  cacheKeys,
} = require("../services/cache.service");
const AppError = require("../utils/AppError");

const getRestaurants = async (req, res, next) => {
  try {
    const key = cacheKeys.restaurant.listings();
    const cached = await get(key);
    if (cached !== null) {
      return res.status(200).json({ restaurants: cached });
    }

    const restaurants = await Restaurant.find().lean();
    await set(key, restaurants);

    return res.status(200).json({ restaurants });
  } catch (error) {
    // console.error("Error fetching restaurants:", error);
    next(error);
  }
};

const addRestaurant = async (req, res, next) => {
  try {
    const { name, address, phone } = req.body || {};

    const restaurantPayload = {
      name,
    };

    if (address !== undefined) restaurantPayload.address = address;

    if (phone !== undefined) restaurantPayload.phone = phone;

    if (req.userId) restaurantPayload.createdBy = req.userId;

    const restaurant = await Restaurant.create(restaurantPayload);
    await invalidate(cacheKeys.restaurant.listings());

    return res.status(201).json({
      message: "New restaurant added",
      restaurant,
    });
  } catch (error) {
    // console.error("Error adding restaurant:", error);
    next(error);
  }
};

const updateRestaurant = async (req, res, next) => {
  try {
    const { id } = req.params;
    const body = req.body || {};

    const allowedFields = ["name", "address", "phone"];
    const updates = {};

    for (const key of allowedFields) {
      if (Object.prototype.hasOwnProperty.call(body, key)) {
        const value = body[key];

        // Allow clearing optional fields with empty string / null
        if (value === null || value === "") {
          updates[key] = value;
          continue;
        }

        if (typeof value === "string") {
          updates[key] = value.trim();
        } else {
          updates[key] = value;
        }
      }
    }

    if (
      Object.prototype.hasOwnProperty.call(updates, "name") &&
      (typeof updates.name !== "string" || updates.name.length === 0)
    ) {
      throw new AppError({
        code: 400,
        message: "Restaurant name cannot be empty",
      });
    }

    const restaurant = await Restaurant.findByIdAndUpdate(
      id,
      { $set: updates },
      { new: true, runValidators: true },
    );

    if (!restaurant) {
      throw new AppError({ code: 404, message: "Restaurant not found" });
    }

    await invalidate(cacheKeys.restaurant.listings());

    return res.status(200).json({
      message: "Restaurant updated",
      restaurant,
    });
  } catch (error) {
    if (error?.name === "CastError") {
      next({ code: 400, message: "Invalid restaurant id" });
    }
    // console.error("Error updating restaurant:", error);
    next(error);
  }
};

const removeRestaurant = async (req, res, next) => {
  try {
    const { id } = req.params;

    const restaurant = await Restaurant.findByIdAndDelete(id);

    if (!restaurant) {
      throw new AppError({ code: 404, message: "Restaurant not found" });
    }

    await invalidate(cacheKeys.restaurant.listings());

    return res.status(200).json({
      message: "Restaurant removed",
      restaurant,
    });
  } catch (error) {
    if (error?.name === "CastError") {
      next({ code: 400, message: "Invalid restaurant id" });
    }
    // console.error("Error removing restaurant:", error);
    next(error);
  }
};

module.exports = {
  getRestaurants,
  addRestaurant,
  updateRestaurant,
  removeRestaurant,
};
