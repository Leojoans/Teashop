
import Banner from "../models/Banner.js";
import {
  uploadToCloudinary,
  deleteFromCloudinary,
} from "../utils/cloudinaryUpload.js";

const FIELDS = [
  "title",
  "subtitle",
  "buttonText",
  "buttonLink",
  "displayOrder",
  "status",
];

// PUBLIC: active banners
export const getBanners = async (req, res) => {
  try {
    const banners = await Banner.find({
      status: "active",
    }).sort({
      displayOrder: 1,
      createdAt: -1,
    });

    res.json(banners);
  } catch (error) {
    res.status(500).json({
      message: "Failed to load banners",
    });
  }
};

// ADMIN: all banners
export const adminGetBanners = async (req, res) => {
  try {
    const banners = await Banner.find().sort({
      displayOrder: 1,
      createdAt: -1,
    });

    res.json(banners);
  } catch (error) {
    res.status(500).json({
      message: "Failed to load banners",
    });
  }
};

// CREATE BANNER
export const createBanner = async (req, res) => {
  let uploadedImage = null;

  try {
    if (!req.body.title) {
      return res.status(400).json({
        message: "Title is required",
      });
    }

    if (!req.file) {
      return res.status(400).json({
        message: "Banner image is required",
      });
    }

    uploadedImage = await uploadToCloudinary(
      req.file.buffer,
      "banners"
    );

    const data = Object.fromEntries(
      FIELDS
        .filter((field) => req.body[field] !== undefined)
        .map((field) => [field, req.body[field]])
    );

    const banner = await Banner.create({
      ...data,
      image: uploadedImage.url,
    });

    res.status(201).json(banner);
  } catch (error) {
    if (uploadedImage) {
      await deleteFromCloudinary(uploadedImage.url);
    }

    res.status(500).json({
      message: "Failed to create banner",
      error: error.message,
    });
  }
};

// UPDATE BANNER
export const updateBanner = async (req, res) => {
  let uploadedImage = null;

  try {
    const banner = await Banner.findById(req.params.id);

    if (!banner) {
      return res.status(404).json({
        message: "Banner not found",
      });
    }

    FIELDS.forEach((field) => {
      if (req.body[field] !== undefined) {
        banner[field] = req.body[field];
      }
    });

    if (req.file) {
      uploadedImage = await uploadToCloudinary(
        req.file.buffer,
        "banners"
      );

      const oldImage = banner.image;

      banner.image = uploadedImage.url;

      await banner.save();

      await deleteFromCloudinary(oldImage);

      return res.json(banner);
    }

    await banner.save();

    res.json(banner);
  } catch (error) {
    if (uploadedImage) {
      await deleteFromCloudinary(uploadedImage.url);
    }

    res.status(500).json({
      message: "Failed to update banner",
      error: error.message,
    });
  }
};

// DELETE BANNER
export const deleteBanner = async (req, res) => {
  try {
    const banner = await Banner.findByIdAndDelete(
      req.params.id
    );

    if (!banner) {
      return res.status(404).json({
        message: "Banner not found",
      });
    }

    await deleteFromCloudinary(banner.image);

    res.json({
      message: "Banner deleted",
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to delete banner",
      error: error.message,
    });
  }
};
