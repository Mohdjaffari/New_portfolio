import mongoose from "mongoose";
import Project from "../Models/Projects.js";
import { ProjectEngagement, ProjectComment } from "../Models/ProjectEngagement.js";

async function exists(id) {
  return mongoose.isValidObjectId(id) && await Project.exists({ _id: id });
}
async function summary(project, visitor) {
  const [views, likes, comments, entry] = await Promise.all([
    ProjectEngagement.countDocuments({ project, viewed: true }),
    ProjectEngagement.countDocuments({ project, liked: true }),
    ProjectComment.countDocuments({ project }),
    ProjectEngagement.findOne({ project, visitor }).lean(),
  ]);
  return { views, likes, comments, liked: Boolean(entry?.liked) };
}
export async function projectActivity(req, res, next) {
  try {
    const project = req.params.id;
    if (!await exists(project)) return res.status(404).json({ success: false, message: "Project not found." });
    const { visitor, liked } = req.body;
    if (typeof visitor !== "string" || !/^[a-f0-9-]{36}$/i.test(visitor) || (liked !== undefined && typeof liked !== "boolean")) {
      return res.status(400).json({ success: false, message: "Invalid activity data." });
    }
    const changes = liked === undefined ? { viewed: true } : { liked };
    try { await ProjectEngagement.findOneAndUpdate({ project, visitor }, { $set: changes }, { upsert: true }); }
    catch (error) {
      if (error.code !== 11000) throw error;
      await ProjectEngagement.updateOne({ project, visitor }, { $set: changes });
    }
    res.json({ success: true, data: await summary(project, visitor) });
  } catch (error) { next(error); }
}
export async function projectComments(req, res, next) {
  try {
    const project = req.params.id;
    if (!await exists(project)) return res.status(404).json({ success: false, message: "Project not found." });
    const page = Math.max(1, Math.min(100000, Number.parseInt(req.query.page, 10) || 1));
    const [comments, total] = await Promise.all([
      ProjectComment.find({ project }).sort({ createdAt: -1 }).skip((page - 1) * 20).limit(20).lean(),
      ProjectComment.countDocuments({ project }),
    ]);
    res.json({ success: true, data: { comments, total, hasMore: page * 20 < total } });
  } catch (error) { next(error); }
}
export async function addProjectComment(req, res, next) {
  try {
    const project = req.params.id;
    if (!await exists(project)) return res.status(404).json({ success: false, message: "Project not found." });
    const { name, message } = req.body;
    if (typeof name !== "string" || !name.trim() || name.trim().length > 60 || typeof message !== "string" || !message.trim() || message.trim().length > 2000) {
      return res.status(400).json({ success: false, message: "Enter a name and comment of up to 2,000 characters." });
    }
    const comment = await ProjectComment.create({ project, name, message });
    res.status(201).json({ success: true, data: comment });
  } catch (error) { next(error); }
}
