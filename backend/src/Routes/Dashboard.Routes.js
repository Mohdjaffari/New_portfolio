import { Router } from "express";
import Project from "../Models/Projects.js";
import Blog from "../Models/Blogs.js";
import Profile from "../Models/Profile.js";
import { protect } from "../Middleware/AuthMiddleware.js";

const router = Router();
router.get("/", protect, async (_req, res, next) => {
  try {
    const [projects, blogs, profiles, statuses, types, recentProjects, recentBlogs] = await Promise.all([
      Project.countDocuments(),
      Blog.countDocuments(),
      Profile.countDocuments(),
      Blog.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }]),
      Project.aggregate([{ $group: { _id: "$type", count: { $sum: 1 } } }]),
      Project.find().select("title image type updatedAt createdAt").sort({ updatedAt: -1, createdAt: -1 }).limit(6).lean(),
      Blog.find().select("title coverImage status updatedAt createdAt").sort({ updatedAt: -1, createdAt: -1 }).limit(6).lean(),
    ]);
    const recent = [
      ...recentProjects.map((item) => ({ ...item, kind: "project" })),
      ...recentBlogs.map((item) => ({ ...item, kind: "blog" })),
    ].sort((a, b) => new Date(b.updatedAt || b.createdAt || 0) - new Date(a.updatedAt || a.createdAt || 0)).slice(0, 6);
    res.json({ success: true, data: { counts: { projects, blogs, profiles }, statuses, types, recent } });
  } catch (error) { next(error); }
});

export default router;
