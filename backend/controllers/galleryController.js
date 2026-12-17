// D:\tea\backend\controllers\galleryController.js
import GalleryPhoto from "../models/GalleryPhoto.js";
import { uploadToCloudinary, deleteFromCloudinary } from "../utils/cloudinaryUpload.js";

// PUBLIC  ?limit=6
export const getGallery = async (req, res) => {
  try {
    const limit = Math.min(Number(req.query.limit) || 100, 200);
    res.json(
      await GalleryPhoto.find({ status: "active" }).sort({ displayOrder: 1, createdAt: -1 }).limit(limit)
    );
  } catch (e) {
    res.status(500).json({ message: "Failed to load photos" });
  }
};

// ADMIN
export const adminGetGallery = async (req, res) => {
  try {
    res.json(await GalleryPhoto.find().sort({ displayOrder: 1, createdAt: -1 }));
  } catch (e) {
    res.status(500).json({ message: "Failed to load photos" });
  }
};

// upload one or many photos at once (field "images")
export const createPhotos = async (req, res) => {
  const urls = [];
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ message: "Please choose at least one image" });
    }
    for (const file of req.files) {
      const { url } = await uploadToCloudinary(file.buffer, "gallery");
      urls.push(url);
    }
    const docs = await GalleryPhoto.insertMany(
      urls.map((url) => ({ title: req.body.title || "", image: url }))
    );
    res.status(201).json(docs);
  } catch (e) {
    await Promise.all(urls.map((url) => deleteFromCloudinary(url)));
    res.status(500).json({ message: "Failed to upload photos", error: e.message });
  }
};

export const updatePhoto = async (req, res) => {
  try {
    const photo = await GalleryPhoto.findById(req.params.id);
    if (!photo) return res.status(404).json({ message: "Photo not found" });

    ["title", "displayOrder", "status"].forEach((f) => {
      if (req.body[f] !== undefined) photo[f] = req.body[f];
    });
    await photo.save();
    res.json(photo);
  } catch (e) {
    res.status(500).json({ message: "Failed to update photo", error: e.message });
  }
};

export const deletePhoto = async (req, res) => {
  try {
    const photo = await GalleryPhoto.findByIdAndDelete(req.params.id);
    if (!photo) return res.status(404).json({ message: "Photo not found" });
    await deleteFromCloudinary(photo.image);
    res.json({ message: "Photo deleted" });
  } catch (e) {
    res.status(500).json({ message: "Failed to delete photo" });
  }
};