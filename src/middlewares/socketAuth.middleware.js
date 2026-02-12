const jwt = require("jsonwebtoken");
const { config } = require("../config/envConfig");
const AppError = require("../utils/AppError");

const JWT_SECRET = config.jwt_secret;

const socketAuth = (socket, next) => {
  try {
    const token = socket.handshake.auth?.token || socket.handshake.query?.token;
    if (!token) {
      throw new AppError({ code: 403, message: "Authentication required" });
    }
    jwt.verify(token, JWT_SECRET, (err, decoded) => {
      if (err)
        throw new AppError({ code: 401, message: "Invalid or expired token" });

      // console.log("socket user authenticated", socket.id);

      socket.userId = decoded.userId;
      socket.email = decoded.email;
      socket.roles = decoded.roles;
      next();
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { socketAuth };
