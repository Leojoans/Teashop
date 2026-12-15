// D:\tea\backend\models\Blog.js
import mongoose from "mongoose";

const blogSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true },
    coverImage: { type: String, default: "" },
    excerpt: { type: String, default: "" },
    content: { type: String, required: true },
    author: { type: String, default: "Tea Shop" },
    status: { type: String, enum: ["draft", "published"], default: "draft" },
    publishedAt: { type: Date },
  },
  { timestamps: true }
);

export default mongoose.model("Blog", blogSchema);