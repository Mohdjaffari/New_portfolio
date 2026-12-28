import { Router } from "express";
import rateLimit from "express-rate-limit";
import { listBlogs, listPublishedBlogs, listBlogCategories, createBlogCategory, createBlog, updateBlog, deleteBlog, getPublishedBlog, updateBlogEngagement, getBlogLikeStates, listBlogComments, createBlogComment, listRecentComments, deleteBlogComment } from "../Controllers/Blog.controller.js";
import { receiveBlogCover } from "../Services/blogCoverUpload.js";
import { protect } from "../Middleware/AuthMiddleware.js";

const router = Router();
const commentLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { success: false, message: "Too many comments submitted. Please wait a few minutes." },
});
const engagementLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 120,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { success: false, message: "Too many requests. Please slow down." },
});

router.get("/", protect, listBlogs);
router.get("/published", listPublishedBlogs);
router.get("/categories", listBlogCategories);
router.get("/comments", protect, listRecentComments);
router.delete("/comments/:id", protect, deleteBlogComment);
router.get("/articles/:identifier", getPublishedBlog);
router.post("/engagement/states", engagementLimiter, getBlogLikeStates);
router.post("/articles/:identifier/engagement", engagementLimiter, updateBlogEngagement);
router.get("/articles/:identifier/comments", listBlogComments);
router.post("/articles/:identifier/comments", commentLimiter, createBlogComment);
router.post("/categories", protect, createBlogCategory);
router.post("/", protect, receiveBlogCover, createBlog);
router.put("/:id", protect, receiveBlogCover, updateBlog);
router.delete("/:id", protect, deleteBlog);
export default router;
