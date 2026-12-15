// D:\tea\backend\routes\galleryRoutes.js
import express from "express";
import {
  getGallery, adminGetGallery, createPhotos, updatePhoto, deletePhoto,
} from "../controllers/galleryController.js";
import { protect, adminOnly } from "../middleware/authMiddleware.js";
import { uploadMany } from "../middleware/uploadMiddleware.js";

const router = express.Router();

router.get("/", getGallery);
router.get("/admin/all", protect, adminOnly, adminGetGallery);
router.post("/", protect, adminOnly, uploadMany("gallery", "images", 10), createPhotos);
router.put("/:id", protect, adminOnly, updatePhoto);
router.delete("/:id", protect, adminOnly, deletePhoto);

export default router;