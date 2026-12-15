// D:\tea\backend\seed\createAdmin.js
// Run once:  node seed/createAdmin.js
import "dotenv/config";
import mongoose from "mongoose";
import User from "../models/User.js";

const run = async () => {
  const { MONGODB_URI, ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;

  if (!MONGODB_URI || !ADMIN_EMAIL || !ADMIN_PASSWORD) {
    console.log("Set MONGODB_URI, ADMIN_EMAIL and ADMIN_PASSWORD in .env first");
    process.exit(1);
  }

  await mongoose.connect(MONGODB_URI);

  const exists = await User.findOne({ email: ADMIN_EMAIL.toLowerCase() });
  if (exists) {
    console.log("Admin already exists:", exists.email);
  } else {
    await User.create({
      name: ADMIN_NAME || "Admin",
      email: ADMIN_EMAIL,
      password: ADMIN_PASSWORD,
      role: "admin",
    });
    console.log("Admin created:", ADMIN_EMAIL);
  }

  await mongoose.disconnect();
  process.exit(0);
};

run().catch((e) => {
  console.error(e);
  process.exit(1);
});