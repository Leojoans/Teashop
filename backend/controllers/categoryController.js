// D:\tea\backend\controllers\categoryController.js
import slugify from "slugify";
import Category from "../models/Category.js";
import Product from "../models/Product.js";
import { deleteUpload } from "../utils/deleteFile.js";

const FIELDS = ["name", "description", "displayOrder", "status"];

const makeSlug = async (name, ignoreId) => {
  const base = slugify(name, { lower: true, strict: true }) || "category";
  let slug = base;
  let n = 1;
  for (;;) {
    const query = { slug };
    if (ignoreId) query._id = { $ne: ignoreId };
    if (!(await Category.findOne(query))) return slug;
    slug = `${base}-${++n}`;
  }
};

// PUBLIC
export const getCategories = async (req, res) => {
  try {
    res.json(await Category.find({ status: "active" }).sort({ displayOrder: 1, name: 1 }));
  } catch (e) {
    res.status(500).json({ message: "Failed to load categories" });
  }
};

export const getCategoryBySlug = async (req, res) => {
  try {
    const category = await Category.findOne({ slug: req.params.slug, status: "active" });
    if (!category) return res.status(404).json({ message: "Category not found" });
    res.json(category);
  } catch (e) {
    res.status(500).json({ message: "Failed to load category" });
  }
};

// ADMIN
export const adminGetCategories = async (req, res) => {
  try {
    res.json(await Category.find().sort({ displayOrder: 1, name: 1 }));
  } catch (e) {
    res.status(500).json({ message: "Failed to load categories" });
  }
};

export const createCategory = async (req, res) => {
  try {
    const { name } = req.body;
    if (!name) return res.status(400).json({ message: "Category name is required" });
    if (await Category.findOne({ name: new RegExp(`^${name.trim()}$`, "i") })) {
      if (req.file) deleteUpload(`/uploads/categories/${req.file.filename}`);
      return res.status(409).json({ message: "Category name already exists" });
    }

    const data = Object.fromEntries(FIELDS.filter((f) => req.body[f] !== undefined).map((f) => [f, req.body[f]]));
    const category = await Category.create({
      ...data,
      slug: await makeSlug(name),
      image: req.file ? `/uploads/categories/${req.file.filename}` : "",
    });
    res.status(201).json(category);
  } catch (e) {
    if (req.file) deleteUpload(`/uploads/categories/${req.file.filename}`);
    res.status(500).json({ message: "Failed to create category", error: e.message });
  }
};

export const updateCategory = async (req, res) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) {
      if (req.file) deleteUpload(`/uploads/categories/${req.file.filename}`);
      return res.status(404).json({ message: "Category not found" });
    }

    const newName = req.body.name?.trim();
    if (newName && newName !== category.name) {
      const clash = await Category.findOne({ name: new RegExp(`^${newName}$`, "i"), _id: { $ne: category._id } });
      if (clash) {
        if (req.file) deleteUpload(`/uploads/categories/${req.file.filename}`);
        return res.status(409).json({ message: "Category name already exists" });
      }
      category.slug = await makeSlug(newName, category._id);
    }

    FIELDS.forEach((f) => {
      if (req.body[f] !== undefined) category[f] = req.body[f];
    });

    if (req.file) {
      deleteUpload(category.image);
      category.image = `/uploads/categories/${req.file.filename}`;
    }

    await category.save();
    res.json(category);
  } catch (e) {
    res.status(500).json({ message: "Failed to update category", error: e.message });
  }
};

export const deleteCategory = async (req, res) => {
  try {
    const used = await Product.exists({ category: req.params.id });
    if (used) {
      return res.status(400).json({ message: "This category has products. Move or delete them first." });
    }
    const category = await Category.findByIdAndDelete(req.params.id);
    if (!category) return res.status(404).json({ message: "Category not found" });
    deleteUpload(category.image);
    res.json({ message: "Category deleted" });
  } catch (e) {
    res.status(500).json({ message: "Failed to delete category" });
  }
};