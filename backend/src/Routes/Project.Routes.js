
import { Router } from "express";
import rateLimit from "express-rate-limit";

import { receiveProjectImages } from "../Middleware/Projectupload.middleware.js";
import { createProject, getProjects, getProject, updateProject, deleteProject } from "../Controllers/Project.controller.js";
import { protect } from "../Middleware/AuthMiddleware.js";
import { projectActivity, projectComments, addProjectComment } from "../Controllers/ProjectActivity.controller.js";

const router = Router();
const commentLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { success: false, message: "Too many comments submitted. Please wait a few minutes." },
});
const activityLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 120,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { success: false, message: "Too many requests. Please slow down." },
});

router.get("/projects", getProjects);
router.get("/projects/:id", getProject);
router.post("/projects/:id/activity", activityLimiter, projectActivity);
router.get("/projects/:id/comments", projectComments);
router.post("/projects/:id/comments", commentLimiter, addProjectComment);

router.post(
  "/create-project",
  protect,
  receiveProjectImages,
  createProject
);
router.put("/projects/:id", protect, receiveProjectImages, updateProject);
router.delete("/projects/:id", protect, deleteProject);

export default router;
