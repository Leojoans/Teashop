// D:\tea\backend\controllers\blogController.js
import slugify from "slugify";
import Blog from "../models/Blog.js";
import { uploadToCloudinary, deleteFromCloudinary } from "../utils/cloudinaryUpload.js";

const FIELDS = ["title", "excerpt", "content", "author", "status"];

const makeSlug = async (title, ignoreId) => {
  const base = slugify(title, { lower: true, strict: true }) || "blog";
  let slug = base;
  let n = 1;
  for (;;) {
    const query = { slug };
    if (ignoreId) query._id = { $ne: ignoreId };
    if (!(await Blog.findOne(query))) return slug;
    slug = `${base}-${++n}`;
  }
};

// PUBLIC: published blogs, newest first  ?page=1&limit=9
export const getBlogs = async (req, res) => {
  try {
    const limit = Math.min(Number(req.query.limit) || 9, 30);
    const page = Math.max(Number(req.query.page) || 1, 1);
    const query = { status: "published" };

    const total = await Blog.countDocuments(query);
    const blogs = await Blog.find(query)
      .select("-content")
      .sort({ publishedAt: -1, createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit);

    res.json({ blogs, page, pages: Math.ceil(total / limit), total });
  } catch (e) {
    res.status(500).json({ message: "Failed to load blogs" });
  }
};

export const getBlogBySlug = async (req, res) => {
  try {
    const blog = await Blog.findOne({ slug: req.params.slug, status: "published" });
    if (!blog) return res.status(404).json({ message: "Blog not found" });
    res.json(blog);
  } catch (e) {
    res.status(500).json({ message: "Failed to load blog" });
  }
};

// ADMIN
export const adminGetBlogs = async (req, res) => {
  try {
    res.json(await Blog.find().select("-content").sort({ createdAt: -1 }));
  } catch (e) {
    res.status(500).json({ message: "Failed to load blogs" });
  }
};

// admin edit needs the full content
export const adminGetBlog = async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id);
    if (!blog) return res.status(404).json({ message: "Blog not found" });
    res.json(blog);
  } catch (e) {
    res.status(500).json({ message: "Failed to load blog" });
  }
};

export const createBlog = async (req, res) => {
  let uploaded = null;
  try {
    const { title, content } = req.body;
    if (!title || !content) {
      return res.status(400).json({ message: "Title and content are required" });
    }

    const data = Object.fromEntries(FIELDS.filter((f) => req.body[f] !== undefined).map((f) => [f, req.body[f]]));
    if (!data.excerpt) data.excerpt = content.slice(0, 160);
    const slug = await makeSlug(title);
    if (req.file) uploaded = await uploadToCloudinary(req.file.buffer, "blogs");

    const blog = await Blog.create({
      ...data,
      slug,
      coverImage: uploaded?.url || "",
      publishedAt: data.status === "published" ? new Date() : undefined,
    });
    res.status(201).json(blog);
  } catch (e) {
    await deleteFromCloudinary(uploaded?.url);
    res.status(500).json({ message: "Failed to create blog", error: e.message });
  }
};

export const updateBlog = async (req, res) => {
  let uploaded = null;
  try {
    const blog = await Blog.findById(req.params.id);
    if (!blog) return res.status(404).json({ message: "Blog not found" });

    const newTitle = req.body.title?.trim();
    if (newTitle && newTitle !== blog.title) blog.slug = await makeSlug(newTitle, blog._id);

    FIELDS.forEach((f) => {
      if (req.body[f] !== undefined) blog[f] = req.body[f];
    });
    if (!blog.excerpt) blog.excerpt = blog.content.slice(0, 160);
    if (blog.status === "published" && !blog.publishedAt) blog.publishedAt = new Date();

    const oldImage = blog.coverImage;
    if (req.file) {
      uploaded = await uploadToCloudinary(req.file.buffer, "blogs");
      blog.coverImage = uploaded.url;
    }

    await blog.save();
    if (uploaded) await deleteFromCloudinary(oldImage);
    res.json(blog);
  } catch (e) {
    await deleteFromCloudinary(uploaded?.url);
    res.status(500).json({ message: "Failed to update blog", error: e.message });
  }
};

export const deleteBlog = async (req, res) => {
  try {
    const blog = await Blog.findByIdAndDelete(req.params.id);
    if (!blog) return res.status(404).json({ message: "Blog not found" });
    await deleteFromCloudinary(blog.coverImage);
    res.json({ message: "Blog deleted" });
  } catch (e) {
    res.status(500).json({ message: "Failed to delete blog" });
  }
};