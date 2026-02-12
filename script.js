const jwt = require("jsonwebtoken");

const token = jwt.sign(
  {
    userId: "698c3b147e79356f04c24c92",
    email: "test11@example.com",
    name: "Test User11",
    roles: ["customer", "admin"],
  },
  "new_secret",
  { expiresIn: "30d" },
);

console.log("token--", token);
