// D:\tea\backend\server.js  (REPLACES the previous file - admin routes + production safety)
import "dotenv/config";
import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import path from "path";
import { fileURLToPath } from "url";

import authRoutes from "./routes/authRoutes.js";
import settingRoutes from "./routes/settingRoutes.js";
import bannerRoutes from "./routes/bannerRoutes.js";
import categoryRoutes from "./routes/categoryRoutes.js";
import productRoutes from "./routes/productRoutes.js";
import blogRoutes from "./routes/blogRoutes.js";
import galleryRoutes from "./routes/galleryRoutes.js";
import reviewRoutes from "./routes/reviewRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import { notFound, errorHandler } from "./middleware/errorMiddleware.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const isProd = process.env.NODE_ENV === "production";

// ---------- JWT secret check ----------
const secret = process.env.JWT_SECRET || "";
if (secret.length < 32 || secret.includes("PASTE_YOUR")) {
  const msg =
    "JWT_SECRET is missing, too short or still the placeholder. Create one with: " +
    "node -e \"console.log(require('crypto').randomBytes(48).toString('hex'))\"";
  if (isProd) {
    console.error(msg);
    process.exit(1);
  }
  console.warn("WARNING: " + msg);
}

const app = express();
if (isProd) app.set("trust proxy", 1); // needed behind Render / Railway / Nginx

// ---------- Middleware ----------
app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));

// FRONTEND_URL can hold several addresses separated by commas
const origins = (process.env.FRONTEND_URL || "http://localhost:5173").split(",").map((s) => s.trim());
app.use(
  cors({
    origin: (origin, cb) => (!origin || origins.includes(origin) ? cb(null, true) : cb(new Error("Not allowed by CORS"))),
  })
);

app.use("/api", rateLimit({ windowMs: 15 * 60 * 1000, max: 1000, standardHeaders: true, legacyHeaders: false }));
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true }));

// Uploaded images
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// ---------- Routes ----------
app.get("/", (req, res) => {
  res.json({ message: "Tea Shop API is running" });
});

app.use("/api/auth", authRoutes);
app.use("/api/settings", settingRoutes);
app.use("/api/banners", bannerRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/products", productRoutes);
app.use("/api/blogs", blogRoutes);
app.use("/api/gallery", galleryRoutes);
app.use("/api/reviews", reviewRoutes);
app.use("/api/admin", adminRoutes);

// ---------- Errors (must be last) ----------
app.use(notFound);
app.use(errorHandler);

// ---------- Start ----------
const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("MongoDB Connected Successfully");

    app.listen(PORT, () => {
      console.log("================================");
      console.log("TEA SHOP BACKEND STARTED");
      console.log(`Server: http://localhost:${PORT}`);
      console.log("================================");
    });
  } catch (error) {
    console.error("MongoDB Connection Failed:", error.message);
    process.exit(1);
  }
};

startServer();