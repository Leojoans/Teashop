// D:\tea\backend\controllers\reviewController.js
import Review from "../models/Review.js";
import User from "../models/User.js";
import { uploadToCloudinary, deleteFromCloudinary } from "../utils/cloudinaryUpload.js";

const validate = ({ rating, comment }) => {
  const r = Number(rating);
  const c = (comment || "").trim();
  if (!Number.isInteger(r) || r < 1 || r > 5) return { error: "Rating must be between 1 and 5" };
  if (!c) return { error: "Comment is required" };
  if (c.length > 500) return { error: "Comment must be 500 characters or less" };
  return { rating: r, comment: c };
};

// only active customers may write / edit reviews
const ensureCustomer = async (req, res) => {
  if (req.user.role !== "customer") {
    res.status(403).json({ message: "Only customers can write reviews" });
    return null;
  }
  const user = await User.findById(req.user.id);
  if (!user || user.status !== "active") {
    res.status(403).json({ message: "Your account cannot post reviews" });
    return null;
  }
  return user;
};

// PUBLIC: approved reviews  ?page=1&limit=9
export const getReviews = async (req, res) => {
  try {
    const limit = Math.min(Number(req.query.limit) || 9, 30);
    const page = Math.max(Number(req.query.page) || 1, 1);
    const query = { status: "approved" };

    const total = await Review.countDocuments(query);
    const reviews = await Review.find(query)
      .populate("user", "name") // only the name is exposed
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit);

    res.json({ reviews, page, pages: Math.ceil(total / limit), total });
  } catch (e) {
    res.status(500).json({ message: "Failed to load reviews" });
  }
};

// CUSTOMER
export const createReview = async (req, res) => {
  let uploaded = null;
  try {
    if (!(await ensureCustomer(req, res))) return;

    const v = validate(req.body);
    if (v.error) {
      return res.status(400).json({ message: v.error });
    }

    if (req.file) uploaded = await uploadToCloudinary(req.file.buffer, "reviews");

    const review = await Review.create({
      user: req.user.id,
      rating: v.rating,
      comment: v.comment,
      image: uploaded?.url || "",
    });
    res.status(201).json(review);
  } catch (e) {
    await deleteFromCloudinary(uploaded?.url);
    res.status(500).json({ message: "Failed to submit review", error: e.message });
  }
};

export const getMyReviews = async (req, res) => {
  try {
    res.json(await Review.find({ user: req.user.id }).sort({ createdAt: -1 }));
  } catch (e) {
    res.status(500).json({ message: "Failed to load your reviews" });
  }
};

export const updateMyReview = async (req, res) => {
  let uploaded = null;
  try {
    if (!(await ensureCustomer(req, res))) return;

    // user filter = a customer can only touch their own review
    const review = await Review.findOne({ _id: req.params.id, user: req.user.id });
    if (!review) {
      return res.status(404).json({ message: "Review not found" });
    }

    const v = validate({
      rating: req.body.rating ?? review.rating,
      comment: req.body.comment ?? review.comment,
    });
    if (v.error) {
      return res.status(400).json({ message: v.error });
    }

    review.rating = v.rating;
    review.comment = v.comment;

    const oldImage = review.image;
    if (req.file) {
      uploaded = await uploadToCloudinary(req.file.buffer, "reviews");
      review.image = uploaded.url;
    } else if (req.body.removeImage === "true") {
      review.image = "";
    }

    review.status = "pending"; // edited reviews need approval again
    await review.save();
    if (oldImage !== review.image) await deleteFromCloudinary(oldImage);
    res.json(review);
  } catch (e) {
    await deleteFromCloudinary(uploaded?.url);
    res.status(500).json({ message: "Failed to update review", error: e.message });
  }
};

export const deleteMyReview = async (req, res) => {
  try {
    const review = await Review.findOneAndDelete({ _id: req.params.id, user: req.user.id });
    if (!review) return res.status(404).json({ message: "Review not found" });
    await deleteFromCloudinary(review.image);
    res.json({ message: "Review deleted" });
  } catch (e) {
    res.status(500).json({ message: "Failed to delete review" });
  }
};

// ADMIN
export const adminGetReviews = async (req, res) => {
  try {
    const query = {};
    if (["pending", "approved", "rejected"].includes(req.query.status)) query.status = req.query.status;
    res.json(
      await Review.find(query).populate("user", "name email").sort({ createdAt: -1 })
    );
  } catch (e) {
    res.status(500).json({ message: "Failed to load reviews" });
  }
};

export const adminSetStatus = async (req, res) => {
  try {
    const { status } = req.body;
    if (!["pending", "approved", "rejected"].includes(status)) {
      return res.status(400).json({ message: "Invalid status" });
    }
    const review = await Review.findByIdAndUpdate(req.params.id, { status }, { new: true });
    if (!review) return res.status(404).json({ message: "Review not found" });
    res.json(review);
  } catch (e) {
    res.status(500).json({ message: "Failed to update review" });
  }
};

export const adminDeleteReview = async (req, res) => {
  try {
    const review = await Review.findByIdAndDelete(req.params.id);
    if (!review) return res.status(404).json({ message: "Review not found" });
    await deleteFromCloudinary(review.image);
    res.json({ message: "Review deleted" });
  } catch (e) {
    res.status(500).json({ message: "Failed to delete review" });
  }
};