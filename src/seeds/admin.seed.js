const bcrypt = require("bcrypt");
const { User } = require("../models/user.model");

const seedAdminUser = async () => {
  if (process.env.NODE_ENV !== "development") {
    // console.log(" Admin seeding skipped (not development)");
    return;
  }

  const adminEmail = "admin1@gmail.com";

  const existingAdmin = await User.findOne({ email: adminEmail });

  if (existingAdmin) {
    console.log("✅ Admin user already exists, skipping seed");
    return;
  }

  const hashedPassword = await bcrypt.hash("new_admin1", 10);

  await User.create({
    name: "admin user",
    email: adminEmail,
    password: hashedPassword,
    roles: ["customer", "admin"],
  });

  console.log("✅ Admin user seeded successfully");
};

module.exports = { seedAdminUser };
