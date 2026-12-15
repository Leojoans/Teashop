// D:\tea\backend\routes\reviewRoutes.js
import express from "express";
import {
  getReviews, createReview, getMyReviews, updateMyReview, deleteMyReview,
  adminGetReviews, adminSetStatus, adminDeleteReview,
} from "../controllers/reviewController.js";
import { protect, adminOnly } from "../middleware/authMiddleware.js";
import { uploadSingle } from "../middleware/uploadMiddleware.js";
import { formLimiter } from "../middleware/rateLimiters.js";

const router = express.Router();

// public
router.get("/", getReviews);

// admin (keep above "/:id")
router.get("/admin/all", protect, adminOnly, adminGetReviews);
router.put("/admin/:id/status", protect, adminOnly, adminSetStatus);
router.delete("/admin/:id", protect, adminOnly, adminDeleteReview);

// customer
router.get("/mine", protect, getMyReviews);
router.post("/", protect, formLimiter, uploadSingle("reviews"), createReview);
router.put("/:id", protect, uploadSingle("reviews"), updateMyReview);
router.delete("/:id", protect, deleteMyReview);

export default router;