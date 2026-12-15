// D:\tea\backend\routes\adminRoutes.js
import express from "express";
import { getStats, getCustomers, setCustomerStatus } from "../controllers/adminController.js";
import { protect, adminOnly } from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect, adminOnly); // everything here is admin only

router.get("/stats", getStats);
router.get("/customers", getCustomers);
router.put("/customers/:id/status", setCustomerStatus);

export default router;