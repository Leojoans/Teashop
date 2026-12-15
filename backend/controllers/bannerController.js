// D:\tea\backend\controllers\bannerController.js
import Banner from "../models/Banner.js";
import { deleteUpload } from "../utils/deleteFile.js";

const FIELDS = ["title", "subtitle", "buttonText", "buttonLink", "displayOrder", "status"];

// PUBLIC: active banners
export const getBanners = async (req, res) => {
  try {
    res.json(await Banner.find({ status: "active" }).sort({ displayOrder: 1, createdAt: -1 }));
  } catch (e) {
    res.status(500).json({ message: "Failed to load banners" });
  }
};

// ADMIN: all banners
export const adminGetBanners = async (req, res) => {
  try {
    res.json(await Banner.find().sort({ displayOrder: 1, createdAt: -1 }));
  } catch (e) {
    res.status(500).json({ message: "Failed to load banners" });
  }
};

export const createBanner = async (req, res) => {
  try {
    if (!req.body.title) return res.status(400).json({ message: "Title is required" });
    if (!req.file) return res.status(400).json({ message: "Banner image is required" });

    const banner = await Banner.create({
      ...Object.fromEntries(FIELDS.filter((f) => req.body[f] !== undefined).map((f) => [f, req.body[f]])),
      image: `/uploads/banners/${req.file.filename}`,
    });
    res.status(201).json(banner);
  } catch (e) {
    if (req.file) deleteUpload(`/uploads/banners/${req.file.filename}`);
    res.status(500).json({ message: "Failed to create banner", error: e.message });
  }
};

export const updateBanner = async (req, res) => {
  try {
    const banner = await Banner.findById(req.params.id);
    if (!banner) {
      if (req.file) deleteUpload(`/uploads/banners/${req.file.filename}`);
      return res.status(404).json({ message: "Banner not found" });
    }

    FIELDS.forEach((f) => {
      if (req.body[f] !== undefined) banner[f] = req.body[f];
    });

    if (req.file) {
      deleteUpload(banner.image);
      banner.image = `/uploads/banners/${req.file.filename}`;
    }

    await banner.save();
    res.json(banner);
  } catch (e) {
    res.status(500).json({ message: "Failed to update banner", error: e.message });
  }
};

export const deleteBanner = async (req, res) => {
  try {
    const banner = await Banner.findByIdAndDelete(req.params.id);
    if (!banner) return res.status(404).json({ message: "Banner not found" });
    deleteUpload(banner.image);
    res.json({ message: "Banner deleted" });
  } catch (e) {
    res.status(500).json({ message: "Failed to delete banner" });
  }
};