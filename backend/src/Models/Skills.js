import mongoose from "mongoose";
const { Schema } = mongoose;
const skillsSchema = new Schema({
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 50,
    },

    category: {
      type: String,
      trim: true,
      maxlength: 50,
    },

    proficiency: {
      type: String,
      enum: ["Beginner", "Intermediate", "Advanced", "Expert"],
      default: "Intermediate",
    },
})
export default mongoose.model("Skills", skillsSchema);
