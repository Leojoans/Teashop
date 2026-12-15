// D:\tea\backend\seed\resetAdminPassword.js
// Forgot the admin password?   node seed/resetAdminPassword.js "MyNewStrongPassword"
// Uses ADMIN_EMAIL from .env (or pass the email as 2nd argument).
import "dotenv/config";
import mongoose from "mongoose";
import User from "../models/User.js";

const newPassword = process.argv[2];
const email = (process.argv[3] || process.env.ADMIN_EMAIL || "").toLowerCase();

const run = async () => {
  if (!newPassword || newPassword.length < 8 || !email) {
    console.log('Usage: node seed/resetAdminPassword.js "NewPassword(min 8 chars)" [admin@email.com]');
    console.log("(ADMIN_EMAIL in .env is used when the email is not given)");
    process.exit(1);
  }

  await mongoose.connect(process.env.MONGODB_URI);
  const admin = await User.findOne({ email, role: "admin" });
  if (!admin) {
    console.log("No admin account found for:", email);
    process.exit(1);
  }

  admin.password = newPassword; // hashed by the model's pre-save hook
  admin.status = "active";
  await admin.save();
  console.log("Admin password updated for:", email);

  await mongoose.disconnect();
  process.exit(0);
};

run().catch((e) => {
  console.error(e);
  process.exit(1);
});