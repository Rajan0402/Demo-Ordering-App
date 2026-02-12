const expressWinston = require("express-winston");
const { logger } = require("../utils/logger");

const httpLogger = expressWinston.logger({
  winstonInstance: logger,
  meta: true,
  msg: "HTTP {{req.method}} {{req.url}} {{res.statusCode}} {{res.responseTime}}ms",
  colorize: false,
  dynamicMeta: (req, res) => ({
    requestId: req.requestId,
    ip: req.ip,
    userId: req.user?.id,
  }),
});

const errorLogger = expressWinston.errorLogger({
  winstonInstance: logger,
  level: "error",
  colorize: true,
});

module.exports = { httpLogger, errorLogger };
