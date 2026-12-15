// D:\tea\backend\routes\blogRoutes.js
import express from "express";
import {
  getBlogs, getBlogBySlug, adminGetBlogs, adminGetBlog,
  createBlog, updateBlog, deleteBlog,
} from "../controllers/blogController.js";
import { protect, adminOnly } from "../middleware/authMiddleware.js";
import { uploadSingle } from "../middleware/uploadMiddleware.js";

const router = express.Router();

router.get("/", getBlogs);
router.get("/admin/all", protect, adminOnly, adminGetBlogs);   // keep above "/:slug"
router.get("/admin/:id", protect, adminOnly, adminGetBlog);
router.get("/:slug", getBlogBySlug);
router.post("/", protect, adminOnly, uploadSingle("blogs", "image"), createBlog);
router.put("/:id", protect, adminOnly, uploadSingle("blogs", "image"), updateBlog);
router.delete("/:id", protect, adminOnly, deleteBlog);

export default router;