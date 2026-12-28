import mongoose from "mongoose";
import Blog from "../Models/Blogs.js";
import Category from "../Models/Category.js";
import { BlogEngagement, BlogComment } from "../Models/BlogEngagement.js";
import { discardBlogUpload, removeBlogCover } from "../Services/blogCoverUpload.js";

function reportError(error, res, next) {
  if (error?.code === 11000) return res.status(409).json({ success: false, message: "A blog or category with that name already exists." });
  if (error instanceof mongoose.Error.ValidationError || error instanceof mongoose.Error.CastError || error instanceof SyntaxError) {
    return res.status(400).json({ success: false, message: error.message });
  }
  next(error);
}

function parseArray(value, fallback = []) {
  if (value === undefined) return fallback;
  const parsed = typeof value === "string" ? JSON.parse(value) : value;
  if (!Array.isArray(parsed)) throw new SyntaxError("Expected an array.");
  return parsed;
}

export async function listBlogs(_req, res, next) {
  try {
    const blogs = await Blog.find().populate("category", "name").sort({ updatedAt: -1 }).lean();
    const ids = blogs.map((blog) => blog._id);
    const [activity, comments] = await Promise.all([
      BlogEngagement.aggregate([{ $match: { blog: { $in: ids } } }, { $group: {
        _id: "$blog", views: { $sum: { $cond: ["$viewed", 1, 0] } }, likes: { $sum: { $cond: ["$liked", 1, 0] } },
      } }]),
      BlogComment.aggregate([{ $match: { blog: { $in: ids } } }, { $group: { _id: "$blog", count: { $sum: 1 } } }]),
    ]);
    const metrics = new Map(activity.map((item) => [String(item._id), item]));
    const totals = new Map(comments.map((item) => [String(item._id), item.count]));
    res.json({ success: true, data: blogs.map((blog) => ({ ...blog, views: metrics.get(String(blog._id))?.views || 0,
      likes: metrics.get(String(blog._id))?.likes || 0, comments: totals.get(String(blog._id)) || 0 })) });
  } catch (error) { reportError(error, res, next); }
}

export async function listPublishedBlogs(_req, res, next) {
  try {
    const blogs = await Blog.find({ status: "published" }).populate("category", "name").sort({ publishedAt: -1 }).lean();
    const counts = await BlogEngagement.aggregate([
      { $match: { blog: { $in: blogs.map((blog) => blog._id) } } },
      { $group: { _id: "$blog", views: { $sum: { $cond: ["$viewed", 1, 0] } }, likes: { $sum: { $cond: ["$liked", 1, 0] } } } },
    ]);
    const byId = new Map(counts.map((item) => [String(item._id), item]));
    res.json({ success: true, data: blogs.map((blog) => ({ ...blog, views: byId.get(String(blog._id))?.views || 0, likes: byId.get(String(blog._id))?.likes || 0 })) });
  } catch (error) { reportError(error, res, next); }
}

async function findPublishedBlog(identifier) {
  const bySlug = await Blog.findOne({ slug: identifier, status: "published" }).populate("category", "name").lean();
  if (bySlug || !mongoose.isValidObjectId(identifier)) return bySlug;
  return Blog.findOne({ _id: identifier, status: "published" }).populate("category", "name").lean();
}

async function engagementSummary(blog, visitor) {
  const [views, likes, comments, entry] = await Promise.all([
    BlogEngagement.countDocuments({ blog, viewed: true }),
    BlogEngagement.countDocuments({ blog, liked: true }),
    BlogComment.countDocuments({ blog }),
    visitor ? BlogEngagement.findOne({ blog, visitor }).lean() : null,
  ]);
  return { views, likes, comments, liked: Boolean(entry?.liked) };
}

export async function getPublishedBlog(req, res, next) {
  try {
    const blog = await findPublishedBlog(req.params.identifier);
    if (!blog) return res.status(404).json({ success: false, message: "Article not found." });
    res.json({ success: true, data: { ...blog, ...await engagementSummary(blog._id) } });
  } catch (error) { reportError(error, res, next); }
}

export async function updateBlogEngagement(req, res, next) {
  try {
    const { visitor, liked } = req.body;
    if (typeof visitor !== "string" || !/^[a-f0-9-]{36}$/i.test(visitor) || (liked !== undefined && typeof liked !== "boolean")) {
      return res.status(400).json({ success: false, message: "Invalid engagement data." });
    }
    const blog = await findPublishedBlog(req.params.identifier);
    if (!blog) return res.status(404).json({ success: false, message: "Article not found." });
    const changes = liked === undefined ? { viewed: true } : { liked };
    try {
      await BlogEngagement.findOneAndUpdate({ blog: blog._id, visitor }, { $set: changes }, { upsert: true });
    } catch (error) {
      if (error.code !== 11000) throw error;
      await BlogEngagement.updateOne({ blog: blog._id, visitor }, { $set: changes });
    }
    res.json({ success: true, data: await engagementSummary(blog._id, visitor) });
  } catch (error) { reportError(error, res, next); }
}

export async function getBlogLikeStates(req, res, next) {
  try {
    const { visitor, ids } = req.body;
    if (typeof visitor !== "string" || !/^[a-f0-9-]{36}$/i.test(visitor) || !Array.isArray(ids) || ids.length > 500 || ids.some((id) => !mongoose.isValidObjectId(id))) {
      return res.status(400).json({ success: false, message: "Invalid article selection." });
    }
    const entries = await BlogEngagement.find({ visitor, blog: { $in: ids }, liked: true }).select("blog").lean();
    res.json({ success: true, data: entries.map((entry) => String(entry.blog)) });
  } catch (error) { reportError(error, res, next); }
}

export async function listBlogComments(req, res, next) {
  try {
    const blog = await findPublishedBlog(req.params.identifier);
    if (!blog) return res.status(404).json({ success: false, message: "Article not found." });
    const page = Math.max(1, Math.min(100000, Number.parseInt(req.query.page, 10) || 1));
    const [comments, total] = await Promise.all([
      BlogComment.find({ blog: blog._id }).sort({ createdAt: -1 }).skip((page - 1) * 20).limit(20).lean(),
      BlogComment.countDocuments({ blog: blog._id }),
    ]);
    res.json({ success: true, data: { comments, total, page, hasMore: page * 20 < total } });
  } catch (error) { reportError(error, res, next); }
}

export async function createBlogComment(req, res, next) {
  try {
    const { name, message } = req.body;
    if (typeof name !== "string" || !name.trim() || name.trim().length > 60 || typeof message !== "string" || !message.trim() || message.trim().length > 2000) {
      return res.status(400).json({ success: false, message: "Enter a name and a comment of up to 2,000 characters." });
    }
    const blog = await findPublishedBlog(req.params.identifier);
    if (!blog) return res.status(404).json({ success: false, message: "Article not found." });
    const comment = await BlogComment.create({ blog: blog._id, name, message });
    res.status(201).json({ success: true, data: comment });
  } catch (error) { reportError(error, res, next); }
}

export async function listRecentComments(req, res, next) {
  try {
    const comments = await BlogComment.find().sort({ createdAt: -1 }).limit(100).populate("blog", "title slug").lean();
    res.json({ success: true, data: comments });
  } catch (error) { reportError(error, res, next); }
}

export async function deleteBlogComment(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ success: false, message: "Invalid comment ID." });
    const comment = await BlogComment.findByIdAndDelete(req.params.id);
    if (!comment) return res.status(404).json({ success: false, message: "Comment not found." });
    res.json({ success: true, message: "Comment removed." });
  } catch (error) { reportError(error, res, next); }
}

export async function listBlogCategories(_req, res, next) {
  try {
    const categories = await Category.find().sort({ name: 1 });
    res.json({ success: true, data: categories });
  } catch (error) { reportError(error, res, next); }
}

export async function createBlogCategory(req, res, next) {
  try {
    const category = await Category.create({ name: req.body.name });
    res.status(201).json({ success: true, data: category });
  } catch (error) { reportError(error, res, next); }
}

async function writeBlog(req, res, next, editing) {
  let saved = false;
  try {
    let blog;
    if (editing) {
      if (!mongoose.isValidObjectId(req.params.id)) {
        await discardBlogUpload(req.file);
        return res.status(400).json({ success: false, message: "Invalid blog ID." });
      }
      blog = await Blog.findById(req.params.id);
      if (!blog) {
        await discardBlogUpload(req.file);
        return res.status(404).json({ success: false, message: "Blog not found." });
      }
    } else blog = new Blog({ author: req.user?._id ?? null });

    const { title, excerpt, category, status, featured, icon, theme, coverImage, metaTitle, metaDescription } = req.body;
    if (!mongoose.isValidObjectId(category) || !await Category.exists({ _id: category })) {
      await discardBlogUpload(req.file);
      return res.status(400).json({ success: false, message: "Select an existing blog category." });
    }
    const previousCover = blog.coverImage;
    blog.set({
      title, excerpt, category, status: status || "draft",
      featured: featured === true || featured === "true",
      icon: icon || "FileText", theme: theme || "purple",
      tags: parseArray(req.body.tags), content: parseArray(req.body.content),
      metaTitle: metaTitle || "", metaDescription: metaDescription || "",
    });
    if (req.file) blog.coverImage = `/uploads/blogs/${req.file.filename}`;
    else if (coverImage !== undefined) blog.coverImage = coverImage;
    if (blog.status === "published" && !blog.publishedAt) blog.publishedAt = new Date();
    if (blog.status === "draft") blog.publishedAt = null;
    await blog.save();
    saved = true;
    if (previousCover && previousCover !== blog.coverImage) await removeBlogCover(previousCover);
    await blog.populate("category", "name");
    res.status(editing ? 200 : 201).json({ success: true, data: blog });
  } catch (error) {
    if (!saved) await discardBlogUpload(req.file);
    reportError(error, res, next);
  }
}

export const createBlog = (req, res, next) => writeBlog(req, res, next, false);
export const updateBlog = (req, res, next) => writeBlog(req, res, next, true);

export async function deleteBlog(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ success: false, message: "Invalid blog ID." });
    const blog = await Blog.findByIdAndDelete(req.params.id);
    if (!blog) return res.status(404).json({ success: false, message: "Blog not found." });
    await Promise.all([BlogEngagement.deleteMany({ blog: blog._id }), BlogComment.deleteMany({ blog: blog._id })]);
    await removeBlogCover(blog.coverImage);
    res.json({ success: true, message: "Blog deleted." });
  } catch (error) { reportError(error, res, next); }
}
