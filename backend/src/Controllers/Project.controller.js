import mongoose from "mongoose";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import Project from "../Models/Projects.js";
import ProjectCategory from "../Models/ProjectCategoryes.js";
import { ProjectEngagement, ProjectComment } from "../Models/ProjectEngagement.js";

const directory = fileURLToPath(new URL("../../uploads/projects/", import.meta.url));
const uploads = (req) => req.files || [];
const storedPath = (file) => `/uploads/projects/${file.filename}`;
async function removeStored(image) {
  if (typeof image !== "string" || !/^\/uploads\/projects\/[a-f0-9-]{36}\.(jpg|jpeg|png|webp|gif)$/i.test(image)) return;
  await fs.unlink(path.join(directory, path.basename(image))).catch((error) => {
    if (error.code !== "ENOENT") console.warn("Could not remove project image:", error.message);
  });
}
async function discard(req) {
  await Promise.all(uploads(req).map((file) => removeStored(storedPath(file))));
}
function bad(res, message, status = 400) { return res.status(status).json({ success: false, message }); }

async function writeProject(req, res, next, editing) {
  let saved = false;
  try {
    const userId = req.user?._id;
    if (!userId) { await discard(req); return bad(res, "Authentication required.", 401); }
    let project;
    if (editing) {
      if (!mongoose.isValidObjectId(req.params.id)) { await discard(req); return bad(res, "Invalid project ID."); }
      project = await Project.findOne({ _id: req.params.id, userId });
      if (!project) { await discard(req); return bad(res, "Project not found.", 404); }
    } else project = new Project({ userId });

    const { title, description, type, technologies, icon, visual, githubLink, liveLink, category } = req.body;
    if (!mongoose.isValidObjectId(category) || !await ProjectCategory.exists({ _id: category, userId })) {
      await discard(req); return bad(res, "Select an existing project category.");
    }
    let tech, retained;
    try {
      tech = JSON.parse(technologies || "[]");
      retained = req.body.retainedImages === undefined ? null : JSON.parse(req.body.retainedImages);
    } catch { await discard(req); return bad(res, "Invalid project form data."); }
    if (!Array.isArray(tech) || !tech.every((item) => typeof item === "string")) {
      await discard(req); return bad(res, "Technologies must be an array of strings.");
    }
    const previous = [...new Set([...(project.images || []), project.image].filter(Boolean))];
    if (retained !== null && (!Array.isArray(retained) || retained.some((item) => !previous.includes(item)) || new Set(retained).size !== retained.length)) {
      await discard(req); return bad(res, "Invalid retained image selection.");
    }
    const existing = retained ?? previous;
    const newImages = uploads(req).map(storedPath);
    const images = [...existing, ...newImages];
    if (!images.length || images.length > 8) { await discard(req); return bad(res, "Choose between 1 and 8 project images."); }
    const coverIndex = Number(req.body.coverIndex ?? 0);
    if (!Number.isInteger(coverIndex) || coverIndex < 0 || coverIndex >= images.length) { await discard(req); return bad(res, "Invalid cover image."); }
    images.unshift(...images.splice(coverIndex, 1));
    project.set({ title, description, type, technologies: tech, githubLink, liveLink: liveLink || "", category,
      icon: icon || undefined, visual: visual || undefined, image: images[0], images });
    await project.save();
    saved = true;
    await Promise.all(previous.filter((image) => !images.includes(image)).map(removeStored));
    await project.populate("category", "name");
    return res.status(editing ? 200 : 201).json({ success: true, data: project });
  } catch (error) {
    if (!saved) await discard(req);
    if (error instanceof mongoose.Error.ValidationError) return bad(res, error.message);
    next(error);
  }
}
export const createProject = (req, res, next) => writeProject(req, res, next, false);
export const updateProject = (req, res, next) => writeProject(req, res, next, true);

export async function getProject(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return bad(res, "Project not found.", 404);
    const project = await Project.findById(req.params.id).populate("category", "name").lean();
    if (!project) return bad(res, "Project not found.", 404);
    res.json({ success: true, data: project });
  } catch (error) { next(error); }
}

export async function getProjects(req, res, next) {
  try {
    const projects = await Project.find(req.user?._id ? { userId: req.user._id } : {}).populate("category", "name").sort({ createdAt: -1 }).lean();
    const ids = projects.map((project) => project._id);
    const [activity, comments] = await Promise.all([
      ProjectEngagement.aggregate([{ $match: { project: { $in: ids } } }, { $group: {
        _id: "$project", views: { $sum: { $cond: ["$viewed", 1, 0] } }, likes: { $sum: { $cond: ["$liked", 1, 0] } },
      } }]),
      ProjectComment.aggregate([{ $match: { project: { $in: ids } } }, { $group: { _id: "$project", count: { $sum: 1 } } }]),
    ]);
    const metrics = new Map(activity.map((item) => [String(item._id), item]));
    const totals = new Map(comments.map((item) => [String(item._id), item.count]));
    const data = projects.map((project) => ({ ...project, views: metrics.get(String(project._id))?.views || 0,
      likes: metrics.get(String(project._id))?.likes || 0, comments: totals.get(String(project._id)) || 0 }));
    res.json({ success: true, count: data.length, data });
  } catch (error) { next(error); }
}

export async function deleteProject(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return bad(res, "Invalid project ID.");
    const project = await Project.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    if (!project) return bad(res, "Project not found.", 404);
    await Promise.all([...new Set([project.image, ...(project.images || [])])].map(removeStored));
    await Promise.all([ProjectEngagement.deleteMany({ project: project._id }), ProjectComment.deleteMany({ project: project._id })]);
    res.json({ success: true });
  } catch (error) { next(error); }
}
