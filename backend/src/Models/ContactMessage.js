import mongoose from "mongoose";

const contactMessageSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 100 },
  email: { type: String, required: true, trim: true, lowercase: true, maxlength: 150, match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/ },
  subject: { type: String, required: true, trim: true, maxlength: 100 },
  budget: { type: String, trim: true, maxlength: 60, default: "" },
  message: { type: String, required: true, trim: true, minlength: 10, maxlength: 3000 },
  status: { type: String, enum: ["new", "read", "replied", "archived"], default: "new", index: true },
}, { timestamps: true, versionKey: false });
export default mongoose.model("ContactMessage", contactMessageSchema);
