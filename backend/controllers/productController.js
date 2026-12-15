// D:\tea\backend\controllers\productController.js
import slugify from "slugify";
import Product from "../models/Product.js";
import Category from "../models/Category.js";
import { deleteUpload } from "../utils/deleteFile.js";

const FIELDS = ["name", "description", "priceNote", "weight", "featured", "available", "status"];
const MAX_IMAGES = 5;

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const filePaths = (files = []) => files.map((f) => `/uploads/products/${f.filename}`);
const discard = (files) => filePaths(files).forEach(deleteUpload);

const makeSlug = async (name, ignoreId) => {
  const base = slugify(name, { lower: true, strict: true }) || "product";
  let slug = base;
  let n = 1;
  for (;;) {
    const query = { slug };
    if (ignoreId) query._id = { $ne: ignoreId };
    if (!(await Product.findOne(query))) return slug;
    slug = `${base}-${++n}`;
  }
};

// PUBLIC: list with filters  ?category=slug&search=text&featured=true&page=1&limit=12
export const getProducts = async (req, res) => {
  try {
    const { category, search, featured } = req.query;
    const limit = Math.min(Number(req.query.limit) || 12, 50);
    const page = Math.max(Number(req.query.page) || 1, 1);

    const query = { status: "active" };
    if (category) {
      const cat = await Category.findOne({ slug: category });
      query.category = cat ? cat._id : null;
    }
    if (featured === "true") query.featured = true;
    if (search && search.trim()) {
      const rx = new RegExp(escapeRegex(search.trim()), "i");
      query.$or = [{ name: rx }, { description: rx }];
    }

    const total = await Product.countDocuments(query);
    const products = await Product.find(query)
      .populate("category", "name slug")
      .sort({ featured: -1, createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit);

    res.json({ products, page, pages: Math.ceil(total / limit), total });
  } catch (e) {
    res.status(500).json({ message: "Failed to load products" });
  }
};

// PUBLIC: one product
export const getProductBySlug = async (req, res) => {
  try {
    const product = await Product.findOne({ slug: req.params.slug, status: "active" }).populate(
      "category", "name slug"
    );
    if (!product) return res.status(404).json({ message: "Product not found" });
    res.json(product);
  } catch (e) {
    res.status(500).json({ message: "Failed to load product" });
  }
};

// ADMIN: all products
export const adminGetProducts = async (req, res) => {
  try {
    res.json(await Product.find().populate("category", "name slug").sort({ createdAt: -1 }));
  } catch (e) {
    res.status(500).json({ message: "Failed to load products" });
  }
};

export const createProduct = async (req, res) => {
  try {
    const { name, category, price } = req.body;
    if (!name || !category) {
      discard(req.files);
      return res.status(400).json({ message: "Name and category are required" });
    }
    if (!(await Category.findById(category))) {
      discard(req.files);
      return res.status(400).json({ message: "Selected category does not exist" });
    }

    const data = Object.fromEntries(FIELDS.filter((f) => req.body[f] !== undefined).map((f) => [f, req.body[f]]));
    const product = await Product.create({
      ...data,
      category,
      price: price === undefined || price === "" ? undefined : Number(price),
      slug: await makeSlug(name),
      images: filePaths(req.files),
    });
    res.status(201).json(product);
  } catch (e) {
    discard(req.files);
    res.status(500).json({ message: "Failed to create product", error: e.message });
  }
};

export const updateProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      discard(req.files);
      return res.status(404).json({ message: "Product not found" });
    }

    // images to keep (sent by the admin form as JSON), plus new uploads
    let keep = product.images;
    if (req.body.keepImages !== undefined) {
      try {
        keep = JSON.parse(req.body.keepImages).filter((i) => product.images.includes(i));
      } catch {
        keep = product.images;
      }
    }
    const added = filePaths(req.files);
    if (keep.length + added.length > MAX_IMAGES) {
      discard(req.files);
      return res.status(400).json({ message: `A product can have at most ${MAX_IMAGES} images` });
    }

    if (req.body.category && String(req.body.category) !== String(product.category)) {
      if (!(await Category.findById(req.body.category))) {
        discard(req.files);
        return res.status(400).json({ message: "Selected category does not exist" });
      }
      product.category = req.body.category;
    }

    const newName = req.body.name?.trim();
    if (newName && newName !== product.name) product.slug = await makeSlug(newName, product._id);

    FIELDS.forEach((f) => {
      if (req.body[f] !== undefined) product[f] = req.body[f];
    });
    if (req.body.price !== undefined) {
      product.price = req.body.price === "" ? undefined : Number(req.body.price);
    }

    const removed = product.images.filter((i) => !keep.includes(i));
    product.images = [...keep, ...added];
    await product.save();
    removed.forEach(deleteUpload);

    res.json(product);
  } catch (e) {
    discard(req.files);
    res.status(500).json({ message: "Failed to update product", error: e.message });
  }
};

export const deleteProduct = async (req, res) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) return res.status(404).json({ message: "Product not found" });
    product.images.forEach(deleteUpload);
    res.json({ message: "Product deleted" });
  } catch (e) {
    res.status(500).json({ message: "Failed to delete product" });
  }
};