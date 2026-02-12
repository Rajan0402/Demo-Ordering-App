const AppError = require("../utils/AppError");

const validate = (schema, property = "body") => {
  return (req, res, next) => {
    const { error, value } = schema.validate(req[property], {
      abortEarly: false,
      stripUnknown: true,
      errors: {
        wrap: {
          label: false,
        },
      },
    });

    console.log("-----value", value);

    if (error) {
      return next(
        new AppError({
          code: 400,
          message: error.details.map((d) => d.message).join(", "),
        }),
      );
    }

    req[property] = value;
    next();
  };
};

module.exports = { validate };
