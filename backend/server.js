
// D:\tea\backend\server.js

import "dotenv/config";
import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import path from "path";
import { fileURLToPath } from "url";

// Routes
import authRoutes from "./routes/authRoutes.js";
import settingRoutes from "./routes/settingRoutes.js";
import bannerRoutes from "./routes/bannerRoutes.js";
import categoryRoutes from "./routes/categoryRoutes.js";
import productRoutes from "./routes/productRoutes.js";
import blogRoutes from "./routes/blogRoutes.js";
import galleryRoutes from "./routes/galleryRoutes.js";
import reviewRoutes from "./routes/reviewRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";

// Error middleware
import {
  notFound,
  errorHandler,
} from "./middleware/errorMiddleware.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const isProd = process.env.NODE_ENV === "production";

const app = express();

// --------------------------------------------------
// 1. JWT SECRET VALIDATION
// --------------------------------------------------

const secret = process.env.JWT_SECRET || "";

if (secret.length < 32 || secret.includes("PASTE_YOUR")) {
  const message =
    "JWT_SECRET is missing, too short, or still using a placeholder.";

  if (isProd) {
    console.error(message);
    process.exit(1);
  }

  console.warn("WARNING:", message);
}

// --------------------------------------------------
// 2. TRUST PROXY
// --------------------------------------------------

if (isProd) {
  app.set("trust proxy", 1);
}

// --------------------------------------------------
// 3. SECURITY MIDDLEWARE
// --------------------------------------------------

app.use(
  helmet({
    crossOriginResourcePolicy: {
      policy: "cross-origin",
    },
  })
);

// --------------------------------------------------
// 4. CORS CONFIGURATION
// --------------------------------------------------

// FRONTEND_URL supports multiple comma-separated URLs.

const allowedOrigins = (
  process.env.FRONTEND_URL || "http://localhost:5173"
)
  .split(",")
  .map((origin) => origin.trim().replace(/\/+$/, ""))
  .filter(Boolean);

console.log("Allowed frontend origins:", allowedOrigins);

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests without an Origin header
      // (Postman, server-to-server requests, etc.)

      if (!origin) {
        return callback(null, true);
      }

      const normalizedOrigin = origin.replace(/\/+$/, "");

      if (allowedOrigins.includes(normalizedOrigin)) {
        return callback(null, true);
      }

      console.error("CORS blocked origin:", origin);

      return callback(null, false);
    },

    methods: [
      "GET",
      "POST",
      "PUT",
      "PATCH",
      "DELETE",
      "OPTIONS",
    ],

    allowedHeaders: [
      "Content-Type",
      "Authorization",
    ],

    credentials: true,

    optionsSuccessStatus: 204,
  })
);

// --------------------------------------------------
// 5. RATE LIMITING
// --------------------------------------------------

app.use(
  "/api",
  rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 1000,
    standardHeaders: true,
    legacyHeaders: false,
  })
);

// --------------------------------------------------
// 6. BODY PARSING
// --------------------------------------------------

app.use(
  express.json({
    limit: "1mb",
  })
);

app.use(
  express.urlencoded({
    extended: true,
  })
);

// --------------------------------------------------
// 7. STATIC UPLOADS
// --------------------------------------------------

app.use(
  "/uploads",
  express.static(
    path.join(__dirname, "uploads")
  )
);

// --------------------------------------------------
// 8. HEALTH CHECK
// --------------------------------------------------

app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Tea Shop API is running",
    environment: isProd ? "production" : "development",
  });
});

// --------------------------------------------------
// 9. API ROUTES
// --------------------------------------------------

app.use("/api/auth", authRoutes);

app.use("/api/settings", settingRoutes);

app.use("/api/banners", bannerRoutes);

app.use("/api/categories", categoryRoutes);

app.use("/api/products", productRoutes);

app.use("/api/blogs", blogRoutes);

app.use("/api/gallery", galleryRoutes);

app.use("/api/reviews", reviewRoutes);

app.use("/api/admin", adminRoutes);

// --------------------------------------------------
// 10. 404 HANDLER
// --------------------------------------------------

app.use(notFound);

// --------------------------------------------------
// 11. GLOBAL ERROR HANDLER
// --------------------------------------------------

app.use(errorHandler);

// --------------------------------------------------
// 12. START SERVER
// --------------------------------------------------

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    if (!process.env.MONGODB_URI) {
      throw new Error("MONGODB_URI is missing.");
    }

    await mongoose.connect(process.env.MONGODB_URI);

    console.log("MongoDB Connected Successfully");

    app.listen(PORT, () => {
      console.log("--------------------------------");
      console.log("TEA SHOP BACKEND STARTED");
      console.log(`Port: ${PORT}`);
      console.log(`Environment: ${process.env.NODE_ENV || "development"}`);
      console.log("--------------------------------");
    });

  } catch (error) {
    console.error(
      "Server Startup Failed:",
      error.message
    );

    process.exit(1);
  }
};

startServer();
