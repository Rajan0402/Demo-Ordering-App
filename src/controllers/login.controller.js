const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const { User } = require("../models/user.model");
const { config } = require("../config/envConfig");
const AppError = require("../utils/AppError");

const JWT_SECRET = config.jwt_secret;

const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email: email.toLowerCase() }).exec();

    if (!user) {
      throw new AppError({
        code: 404,
        message: "No user found with this email",
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      throw new AppError({ code: 401, message: "Password mismatch" });
    }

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

    return res.status(200).json({ token });
  } catch (error) {
    // console.error("Error in login controller:", error);
    next(error);
  }
};

module.exports = { login };
