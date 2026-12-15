// D:\tea\backend\controllers\adminController.js
import mongoose from "mongoose";
import User from "../models/User.js";
import Product from "../models/Product.js";
import Category from "../models/Category.js";
import Banner from "../models/Banner.js";
import Blog from "../models/Blog.js";
import GalleryPhoto from "../models/GalleryPhoto.js";
import Review from "../models/Review.js";

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Enquiry / ContactMessage arrive in Phase 6; until then they simply count as 0
const countIfExists = async (modelName, query = {}) =>
  mongoose.models[modelName] ? mongoose.models[modelName].countDocuments(query) : 0;

// ADMIN: dashboard numbers
export const getStats = async (req, res) => {
  try {
    const [products, categories, banners, blogs, photos, pendingReviews, customers, newEnquiries, unreadMessages] =
      await Promise.all([
        Product.countDocuments(),
        Category.countDocuments(),
        Banner.countDocuments(),
        Blog.countDocuments(),
        GalleryPhoto.countDocuments(),
        Review.countDocuments({ status: "pending" }),
        User.countDocuments({ role: "customer" }),
        countIfExists("Enquiry", { status: "new" }),
        countIfExists("ContactMessage", { isRead: false }),
      ]);

    res.json({
      products, categories, banners, blogs, photos, pendingReviews, customers,
      newEnquiries, unreadMessages,
      enquiriesEnabled: Boolean(mongoose.models.Enquiry && mongoose.models.ContactMessage),
    });
  } catch (e) {
    res.status(500).json({ message: "Failed to load dashboard numbers" });
  }
};

// ADMIN: customers  ?search=text&page=1
export const getCustomers = async (req, res) => {
  try {
    const limit = 20;
    const page = Math.max(Number(req.query.page) || 1, 1);
    const query = { role: "customer" };

    const search = (req.query.search || "").trim();
    if (search) {
      const rx = new RegExp(escapeRegex(search), "i");
      query.$or = [{ name: rx }, { email: rx }, { phone: rx }];
    }

    const total = await User.countDocuments(query);
    const customers = await User.find(query)
      .select("-password")
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit);

    res.json({ customers, page, pages: Math.ceil(total / limit), total });
  } catch (e) {
    res.status(500).json({ message: "Failed to load customers" });
  }
};

// ADMIN: block / unblock a customer
export const setCustomerStatus = async (req, res) => {
  try {
    const { status } = req.body;
    if (!["active", "blocked"].includes(status)) {
      return res.status(400).json({ message: "Invalid status" });
    }
    const user = await User.findOneAndUpdate(
      { _id: req.params.id, role: "customer" }, // admins can never be blocked from here
      { status },
      { new: true }
    ).select("-password");
    if (!user) return res.status(404).json({ message: "Customer not found" });
    res.json(user);
  } catch (e) {
    res.status(500).json({ message: "Failed to update customer" });
  }
};