const AppError = require("../utils/AppError");

const roleGuard = (...allowedRoles) => {
  return (req, res, next) => {
    const userRoles = req.roles;
    // console.log("user role-----", userRoles);

    if (!Array.isArray(userRoles) || userRoles.length === 0) {
      throw new AppError({
        code: 403,
        message: "User does not have enough privileges",
      });
    }

    const hasPermission = userRoles.some((role) => allowedRoles.includes(role));

    if (!hasPermission)
      throw new AppError({
        code: 403,
        message: "User does not have enough privileges",
      });

    next();
  };
};

module.exports = { roleGuard };
