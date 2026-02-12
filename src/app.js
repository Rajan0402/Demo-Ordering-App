require("dotenv").config();
const http = require("http");
const express = require("express");
const { Server } = require("socket.io");
const cookieParser = require("cookie-parser");

const { attachSocketHandlers } = require("./socket/socket");
const { authGuard } = require("./middlewares/authGuard.middleware");
const { errHandler } = require("./middlewares/errHandler.middleware");
const { httpLogger, errorLogger } = require("./middlewares/logger.middleware");

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: process.env.CORS_ORIGIN || "*",
  },
});

app.use(express.json());
app.use(cookieParser());
app.use(express.urlencoded({ extended: true }));

app.use(httpLogger);

app.get("/", (req, res) => {
  res.send("Helo World");
});

app.use("/register", require("./routes/register.routes"));
app.use("/login", require("./routes/login.routes"));

app.use(authGuard);
app.use("/me", require("./routes/user.routes"));
app.use("/restaurants", require("./routes/restaurant.routes"));
app.use("/orders", require("./routes/order.routes"));

attachSocketHandlers(io);

app.use(errorLogger);
app.use(errHandler);

module.exports = { app, server, io };
