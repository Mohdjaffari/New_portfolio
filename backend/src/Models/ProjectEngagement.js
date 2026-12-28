import mongoose from "mongoose";

const engagement = new mongoose.Schema({
  project: { type: mongoose.Schema.Types.ObjectId, ref: "Project", required: true },
  visitor: { type: String, required: true },
  liked: { type: Boolean, default: false },
  viewed: { type: Boolean, default: false },
}, { timestamps: true });
engagement.index({ project: 1, visitor: 1 }, { unique: true });
const comment = new mongoose.Schema({
  project: { type: mongoose.Schema.Types.ObjectId, ref: "Project", required: true, index: true },
  name: { type: String, required: true, trim: true, maxlength: 60 },
  message: { type: String, required: true, trim: true, maxlength: 2000 },
}, { timestamps: true });
export const ProjectEngagement = mongoose.model("ProjectEngagement", engagement);
export const ProjectComment = mongoose.model("ProjectComment", comment);
