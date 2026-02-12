const jwt = require("jsonwebtoken");
const { config } = require("../config/envConfig");
const AppError = require("../utils/AppError");

const JWT_SECRET = config.jwt_secret;

const authGuard = (req, res, next) => {
  try {
    const authHeader = req.header("authorization");
    if (!authHeader) {
      throw new AppError({ code: 401, message: "Please login to continue" });
    }
    const token = authHeader.split(" ")[1];
    jwt.verify(token, JWT_SECRET, (err, decoded) => {
      if (err)
        throw new AppError({ code: 401, message: "Invalid or expired token!" });

      req.userId = decoded.userId;
      req.email = decoded.email;
      req.roles = decoded.roles;
    });

    next();
  } catch (err) {
    // console.error("Error in Auth Guard:", err);
    next(err);
  }
};

module.exports = { authGuard };
