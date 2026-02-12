const { createLogger, format, transports } = require("winston");

const logger = createLogger({
  level: "info",
  format: format.combine(
    format.timestamp(),
    format.errors({ stack: true }),
    format.json(),
  ),
  defaultMeta: { service: "food-app" },
  transports: [new transports.Console()],
});

logger.info.apply(logger);

module.exports = { logger };
