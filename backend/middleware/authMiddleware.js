// D:\tea\backend\middleware\authMiddleware.js  (REPLACES your file)
// Now also re-checks the account in the database, so a blocked customer is locked out at once.
import jwt from "jsonwebtoken";
import User from "../models/User.js";

export const protect = async (req, res, next) => {
  try {
    const header = req.headers.authorization || "";
    if (!header.startsWith("Bearer ")) {
      return res.status(401).json({ message: "Please login first" });
    }

    const decoded = jwt.verify(header.split(" ")[1], process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select("role status");

    if (!user) return res.status(401).json({ message: "Account not found. Please login again" });
    if (user.status !== "active") return res.status(403).json({ message: "Account is blocked" });

    req.user = { id: user._id.toString(), role: user.role };
    next();
  } catch (error) {
    res.status(401).json({ message: "Session expired. Please login again" });
  }
};

export const adminOnly = (req, res, next) => {
  if (req.user?.role === "admin") return next();
  res.status(403).json({ message: "Admin access only" });
};