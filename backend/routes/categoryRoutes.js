// D:\tea\backend\routes\categoryRoutes.js
import express from "express";
import {
  getCategories, getCategoryBySlug, adminGetCategories,
  createCategory, updateCategory, deleteCategory,
} from "../controllers/categoryController.js";
import { protect, adminOnly } from "../middleware/authMiddleware.js";
import { uploadSingle } from "../middleware/uploadMiddleware.js";

const router = express.Router();

router.get("/", getCategories);
router.get("/admin/all", protect, adminOnly, adminGetCategories); // keep above "/:slug"
router.get("/:slug", getCategoryBySlug);
router.post("/", protect, adminOnly, uploadSingle("categories"), createCategory);
router.put("/:id", protect, adminOnly, uploadSingle("categories"), updateCategory);
router.delete("/:id", protect, adminOnly, deleteCategory);

export default router;