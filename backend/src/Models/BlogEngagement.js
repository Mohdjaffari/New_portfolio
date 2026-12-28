import mongoose from "mongoose";

const engagementSchema = new mongoose.Schema({
  blog: { type: mongoose.Schema.Types.ObjectId, ref: "Blog", required: true },
  visitor: { type: String, required: true },
  liked: { type: Boolean, default: false },
  viewed: { type: Boolean, default: false },
}, { timestamps: true });
engagementSchema.index({ blog: 1, visitor: 1 }, { unique: true });

const commentSchema = new mongoose.Schema({
  blog: { type: mongoose.Schema.Types.ObjectId, ref: "Blog", required: true, index: true },
  name: { type: String, required: true, trim: true, maxlength: 60 },
  message: { type: String, required: true, trim: true, maxlength: 2000 },
}, { timestamps: true });
commentSchema.index({ blog: 1, createdAt: -1 });

export const BlogEngagement = mongoose.model("BlogEngagement", engagementSchema);
export const BlogComment = mongoose.model("BlogComment", commentSchema);
