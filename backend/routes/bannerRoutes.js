// D:\tea\backend\routes\bannerRoutes.js
import express from "express";
import {
  getBanners, adminGetBanners, createBanner, updateBanner, deleteBanner,
} from "../controllers/bannerController.js";
import { protect, adminOnly } from "../middleware/authMiddleware.js";
import { uploadSingle } from "../middleware/uploadMiddleware.js";

const router = express.Router();

router.get("/", getBanners);
router.get("/admin/all", protect, adminOnly, adminGetBanners);
router.post("/", protect, adminOnly, uploadSingle("banners"), createBanner);
router.put("/:id", protect, adminOnly, uploadSingle("banners"), updateBanner);
router.delete("/:id", protect, adminOnly, deleteBanner);

export default router;