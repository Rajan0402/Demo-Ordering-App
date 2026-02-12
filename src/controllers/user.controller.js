const { User } = require("../models/user.model");
const AppError = require("../utils/AppError");

const user = async (req, res, next) => {
  try {
    const email = req.email;

    if (!email) {
      throw new AppError({ code: 400, message: "User email not provided" });
    }

    const userDoc = await User.findOne({ email }).select("name email");

    if (!userDoc) {
      throw new AppError({ code: 404, message: "User not found" });
    }

    return res.status(200).json({ user: userDoc });
  } catch (error) {
    // console.error("Error fetching user info:", error);
    next(error);
  }
};

module.exports = { user };
