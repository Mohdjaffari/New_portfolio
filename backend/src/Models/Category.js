import mongoose from "mongoose";

const categorySchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, lowercase: true, minlength: 2, maxlength: 50, unique: true },
}, { timestamps: true, versionKey: false });

export default mongoose.model("Category", categorySchema);
