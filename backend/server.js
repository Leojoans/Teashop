
import "dotenv/config";

import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";

// --------------------------------------------------
// ROUTES
// --------------------------------------------------

import authRoutes from "./routes/authRoutes.js";
import settingRoutes from "./routes/settingRoutes.js";
import bannerRoutes from "./routes/bannerRoutes.js";
import categoryRoutes from "./routes/categoryRoutes.js";
import productRoutes from "./routes/productRoutes.js";
import blogRoutes from "./routes/blogRoutes.js";
import galleryRoutes from "./routes/galleryRoutes.js";
import reviewRoutes from "./routes/reviewRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";

// --------------------------------------------------
// ERROR MIDDLEWARE
// --------------------------------------------------

import {
  notFound,
  errorHandler,
} from "./middleware/errorMiddleware.js";

// --------------------------------------------------
// BASIC CONFIGURATION
// --------------------------------------------------

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const isProd = process.env.NODE_ENV === "production";

const PORT = process.env.PORT || 5000;

const app = express();

// --------------------------------------------------
// 1. JWT SECRET VALIDATION
// --------------------------------------------------

const secret = process.env.JWT_SECRET || "";

if (
  secret.length < 32 ||
  secret.includes("PASTE_YOUR")
) {
  const message =
    "JWT_SECRET is missing, too short, or invalid.";

  if (isProd) {
    console.error(message);
    process.exit(1);
  }

  console.warn("WARNING:", message);
}

// --------------------------------------------------
// 2. CLOUDINARY ENVIRONMENT VALIDATION
// --------------------------------------------------

const cloudinaryVariables = [
  "CLOUDINARY_CLOUD_NAME",
  "CLOUDINARY_API_KEY",
  "CLOUDINARY_API_SECRET",
];

const missingCloudinary = cloudinaryVariables.filter(
  (key) => !process.env[key]
);

if (missingCloudinary.length > 0) {
  console.error(
    "Missing Cloudinary variables:",
    missingCloudinary.join(", ")
  );

  // Warning only: local disk uploads can still work.
  // Make this a startup failure only after Cloudinary
  // is required by all image-upload modules.
} else {
  console.log("Cloudinary environment variables configured.");
}

// --------------------------------------------------
// 3. TRUST PROXY (RENDER)
// --------------------------------------------------

if (isProd) {
  app.set("trust proxy", 1);
}

// --------------------------------------------------
// 4. CORS CONFIGURATION
// --------------------------------------------------

// Render Environment Variable:
//
// FRONTEND_URL=https://teashop-tau-steel.vercel.app,http://localhost:5173

const allowedOrigins = (
  process.env.FRONTEND_URL ||
  "http://localhost:5173"
)
  .split(",")
  .map((origin) => origin.trim().replace(/\/+$/, ""))
  .filter(Boolean);

console.log("================================");
console.log("ALLOWED FRONTEND ORIGINS");
console.log(allowedOrigins);
console.log("================================");

const corsOptions = {
  origin: (origin, callback) => {

    // Allow Postman and server-to-server requests
    if (!origin) {
      return callback(null, true);
    }

    const normalizedOrigin = origin
      .trim()
      .replace(/\/+$/, "");

    if (allowedOrigins.includes(normalizedOrigin)) {
      return callback(null, true);
    }

    console.error("CORS BLOCKED ORIGIN:", origin);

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
};

app.use(cors(corsOptions));

// Handle browser preflight requests
app.options(/.*/, cors(corsOptions));

// --------------------------------------------------
// 5. SECURITY MIDDLEWARE
// --------------------------------------------------

app.use(
  helmet({
    crossOriginResourcePolicy: {
      policy: "cross-origin",
    },
  })
);

// --------------------------------------------------
// 6. RATE LIMITING
// --------------------------------------------------

app.use(
  "/api",
  rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 1000,
    standardHeaders: true,
    legacyHeaders: false,

    message: {
      success: false,
      message: "Too many requests. Please try again later.",
    },
  })
);

// --------------------------------------------------
// 7. BODY PARSING
// --------------------------------------------------

app.use(
  express.json({
    limit: "5mb",
  })
);

app.use(
  express.urlencoded({
    extended: true,
    limit: "5mb",
  })
);

// --------------------------------------------------
// 8. STATIC IMAGE UPLOADS
// --------------------------------------------------

const uploadDirectory = path.join(
  __dirname,
  "uploads"
);

// Create uploads directory if it does not exist
if (!fs.existsSync(uploadDirectory)) {
  fs.mkdirSync(uploadDirectory, {
    recursive: true,
  });
}

app.use(
  "/uploads",
  express.static(uploadDirectory, {
    index: false,
    maxAge: isProd ? "7d" : 0,

    setHeaders: (res) => {
      res.setHeader(
        "Cross-Origin-Resource-Policy",
        "cross-origin"
      );
    },
  })
);

// --------------------------------------------------
// 9. HEALTH CHECK
// --------------------------------------------------

app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Tea Shop API is running successfully.",

    environment:
      process.env.NODE_ENV || "development",

    database:
      mongoose.connection.readyState === 1
        ? "connected"
        : "disconnected",
  });
});

app.get("/health", (req, res) => {
  const databaseConnected =
    mongoose.connection.readyState === 1;

  res.status(databaseConnected ? 200 : 503).json({
    success: databaseConnected,

    server: "running",

    database: databaseConnected
      ? "connected"
      : "disconnected",
  });
});

// --------------------------------------------------
// 10. API ROUTES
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
// 11. 404 HANDLER
// --------------------------------------------------

app.use(notFound);

// --------------------------------------------------
// 12. GLOBAL ERROR HANDLER
// --------------------------------------------------

app.use(errorHandler);

// --------------------------------------------------
// 13. START SERVER
// --------------------------------------------------

const startServer = async () => {
  try {

    // Validate MongoDB connection string
    if (!process.env.MONGODB_URI) {
      throw new Error(
        "MONGODB_URI is missing in environment variables."
      );
    }

    // Connect MongoDB
    await mongoose.connect(
      process.env.MONGODB_URI
    );

    console.log("MongoDB Connected Successfully");

    // Start Express server
    app.listen(PORT, "0.0.0.0", () => {

      console.log("================================");
      console.log("TEA SHOP BACKEND STARTED");
      console.log("================================");

      console.log(`Port: ${PORT}`);

      console.log(
        `Environment: ${
          process.env.NODE_ENV || "development"
        }`
      );

      console.log(
        `Uploads: ${uploadDirectory}`
      );

      console.log(
        `Allowed Origins: ${allowedOrigins.join(", ")}`
      );

      console.log(
        `Cloudinary: ${
          missingCloudinary.length === 0
            ? "Configured"
            : "Not configured"
        }`
      );

      console.log("================================");

    });

  } catch (error) {

    console.error(
      "SERVER STARTUP FAILED:",
      error.message
    );

    process.exit(1);
  }
};

// --------------------------------------------------
// 14. START APPLICATION
// --------------------------------------------------

startServer();
