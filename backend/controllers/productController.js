
import slugify from "slugify";
import Product from "../models/Product.js";
import Category from "../models/Category.js";

import {
  uploadToCloudinary,
  deleteFromCloudinary,
} from "../utils/cloudinaryUpload.js";

const FIELDS = [
  "name",
  "description",
  "priceNote",
  "weight",
  "featured",
  "available",
  "status",
];

const MAX_IMAGES = 5;

const escapeRegex = (s) =>
  s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const discard = async (images = []) => {
  await Promise.all(
    images.map((image) => deleteFromCloudinary(image))
  );
};

const uploadImages = async (files = []) => {
  const uploaded = [];

  try {
    for (const file of files) {
      const result = await uploadToCloudinary(
        file.buffer,
        "products"
      );

      uploaded.push(result.url);
    }

    return uploaded;
  } catch (error) {
    await discard(uploaded);
    throw error;
  }
};

const makeSlug = async (name, ignoreId) => {
  const base =
    slugify(name, { lower: true, strict: true }) ||
    "product";

  let slug = base;
  let n = 1;

  for (;;) {
    const query = { slug };

    if (ignoreId) {
      query._id = { $ne: ignoreId };
    }

    if (!(await Product.findOne(query))) {
      return slug;
    }

    slug = `${base}-${++n}`;
  }
};

// PUBLIC: LIST PRODUCTS
export const getProducts = async (req, res) => {
  try {
    const { category, search, featured } = req.query;

    const limit = Math.min(
      Number(req.query.limit) || 12,
      50
    );

    const page = Math.max(
      Number(req.query.page) || 1,
      1
    );

    const query = { status: "active" };

    if (category) {
      const cat = await Category.findOne({
        slug: category,
      });

      query.category = cat ? cat._id : null;
    }

    if (featured === "true") {
      query.featured = true;
    }

    if (search && search.trim()) {
      const rx = new RegExp(
        escapeRegex(search.trim()),
        "i"
      );

      query.$or = [
        { name: rx },
        { description: rx },
      ];
    }

    const total = await Product.countDocuments(query);

    const products = await Product.find(query)
      .populate("category", "name slug")
      .sort({ featured: -1, createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit);

    res.json({
      products,
      page,
      pages: Math.ceil(total / limit),
      total,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to load products",
    });
  }
};

// PUBLIC: SINGLE PRODUCT
export const getProductBySlug = async (req, res) => {
  try {
    const product = await Product.findOne({
      slug: req.params.slug,
      status: "active",
    }).populate("category", "name slug");

    if (!product) {
      return res.status(404).json({
        message: "Product not found",
      });
    }

    res.json(product);
  } catch (error) {
    res.status(500).json({
      message: "Failed to load product",
    });
  }
};

// ADMIN: ALL PRODUCTS
export const adminGetProducts = async (req, res) => {
  try {
    const products = await Product.find()
      .populate("category", "name slug")
      .sort({ createdAt: -1 });

    res.json(products);
  } catch (error) {
    res.status(500).json({
      message: "Failed to load products",
    });
  }
};

// CREATE PRODUCT
export const createProduct = async (req, res) => {
  let uploadedImages = [];

  try {
    const { name, category, price } = req.body;

    if (!name || !category) {
      return res.status(400).json({
        message: "Name and category are required",
      });
    }

    if (!(await Category.findById(category))) {
      return res.status(400).json({
        message: "Selected category does not exist",
      });
    }

    if (req.files?.length > MAX_IMAGES) {
      return res.status(400).json({
        message: `A product can have at most ${MAX_IMAGES} images`,
      });
    }

    uploadedImages = await uploadImages(req.files);

    const data = Object.fromEntries(
      FIELDS
        .filter((field) => req.body[field] !== undefined)
        .map((field) => [field, req.body[field]])
    );

    const product = await Product.create({
      ...data,
      category,
      price:
        price === undefined || price === ""
          ? undefined
          : Number(price),
      slug: await makeSlug(name),
      images: uploadedImages,
    });

    res.status(201).json(product);
  } catch (error) {
    await discard(uploadedImages);

    res.status(500).json({
      message: "Failed to create product",
      error: error.message,
    });
  }
};

// UPDATE PRODUCT
export const updateProduct = async (req, res) => {
  let uploadedImages = [];

  try {
    const product = await Product.findById(
      req.params.id
    );

    if (!product) {
      return res.status(404).json({
        message: "Product not found",
      });
    }

    let keep = product.images || [];

    if (req.body.keepImages !== undefined) {
      try {
        const requested = JSON.parse(
          req.body.keepImages
        );

        if (!Array.isArray(requested)) {
          return res.status(400).json({
            message: "keepImages must be an array",
          });
        }

        keep = requested.filter((image) =>
          product.images.includes(image)
        );
      } catch {
        return res.status(400).json({
          message: "Invalid keepImages format",
        });
      }
    }

    const remainingSlots = MAX_IMAGES - keep.length;

    if (remainingSlots < 0) {
      return res.status(400).json({
        message: "Too many existing images selected",
      });
    }

    if ((req.files?.length || 0) > remainingSlots) {
      return res.status(400).json({
        message: `A product can have at most ${MAX_IMAGES} images`,
      });
    }

    if (req.body.category) {
      const categoryExists = await Category.findById(
        req.body.category
      );

      if (!categoryExists) {
        return res.status(400).json({
          message: "Selected category does not exist",
        });
      }

      product.category = req.body.category;
    }

    const newName = req.body.name?.trim();

    if (newName && newName !== product.name) {
      product.slug = await makeSlug(
        newName,
        product._id
      );
    }

    uploadedImages = await uploadImages(req.files);

    FIELDS.forEach((field) => {
      if (req.body[field] !== undefined) {
        product[field] = req.body[field];
      }
    });

    if (req.body.price !== undefined) {
      product.price =
        req.body.price === ""
          ? undefined
          : Number(req.body.price);
    }

    const oldImages = [...(product.images || [])];

    const removed = oldImages.filter(
      (image) => !keep.includes(image)
    );

    product.images = [...keep, ...uploadedImages];

    await product.save();

    await discard(removed);

    res.json(product);
  } catch (error) {
    await discard(uploadedImages);

    res.status(500).json({
      message: "Failed to update product",
      error: error.message,
    });
  }
};

// DELETE PRODUCT
export const deleteProduct = async (req, res) => {
  try {
    const product = await Product.findByIdAndDelete(
      req.params.id
    );

    if (!product) {
      return res.status(404).json({
        message: "Product not found",
      });
    }

    await discard(product.images || []);

    res.json({
      message: "Product deleted",
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to delete product",
      error: error.message,
    });
  }
};
