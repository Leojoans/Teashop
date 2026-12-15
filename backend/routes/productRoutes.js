// D:\tea\backend\routes\productRoutes.js
import express from "express";
import {
  getProducts, getProductBySlug, adminGetProducts,
  createProduct, updateProduct, deleteProduct,
} from "../controllers/productController.js";
import { protect, adminOnly } from "../middleware/authMiddleware.js";
import { uploadMany } from "../middleware/uploadMiddleware.js";

const router = express.Router();

router.get("/", getProducts);
router.get("/admin/all", protect, adminOnly, adminGetProducts); // keep above "/:slug"
router.get("/:slug", getProductBySlug);
router.post("/", protect, adminOnly, uploadMany("products"), createProduct);
router.put("/:id", protect, adminOnly, uploadMany("products"), updateProduct);
router.delete("/:id", protect, adminOnly, deleteProduct);

export default router;