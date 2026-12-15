// D:\tea\backend\models\GalleryPhoto.js
import mongoose from "mongoose";

const galleryPhotoSchema = new mongoose.Schema(
  {
    title: { type: String, default: "", trim: true },
    image: { type: String, required: true },
    displayOrder: { type: Number, default: 0 },
    status: { type: String, enum: ["active", "inactive"], default: "active" },
  },
  { timestamps: true }
);

export default mongoose.model("GalleryPhoto", galleryPhotoSchema);