const errHandler = (err, req, res, next) => {
  let statusCode = err.code || 500;
  let response = {
    code: statusCode,
    message: err.message || "Something went wrong!",
  };

  if (err.details) response.details = err.details;

  if (statusCode >= 500) console.error("🔥 Error:", err);

  res.status(statusCode).json(response);
};

module.exports = { errHandler };
