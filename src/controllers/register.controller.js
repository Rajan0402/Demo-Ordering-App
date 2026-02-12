const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const { User } = require("../models/user.model");
const { config } = require("../config/envConfig");
const AppError = require("../utils/AppError");

const JWT_SECRET = config.jwt_secret;

const register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;

    const existingUser = await User.findOne({
      email: email.toLowerCase(),
    }).exec();
    if (existingUser) {
      throw new AppError({
        code: 409,
        message: "User with this email already exists",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = new User({
      name,
      email: email.toLowerCase(),
      password: hashedPassword,
    });

    await user.save();

    const token = jwt.sign(
      {
        userId: user._id,
        email: user.email,
        name: user.name,
        roles: user.roles,
      },
      JWT_SECRET,
      { expiresIn: "1h" },
    );

    return res.status(201).json({ token });
  } catch (error) {
    // console.error("Error in register controller:", error);
    next(error);
  }
};

module.exports = { register };
