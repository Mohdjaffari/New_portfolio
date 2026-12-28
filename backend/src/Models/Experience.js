import mongoose from "mongoose";
const { Schema } = mongoose;
const experienceSchema = new Schema({
    company: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },

    position: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },

    location: {
      type: String,
      trim: true,
      maxlength: 100,
    },

    employmentType: {
      type: String,
      enum: [
        "Full-time",
        "Part-time",
        "Freelance",
        "Internship",
        "Contract",
      ],
    },

    startDate: Date,

    endDate: Date,

    currentlyWorking: {
      type: Boolean,
      default: false,
    },

    description: {
      type: String,
      trim: true,
      maxlength: 1000,
    },

    technologies: {
      type: [String],
      default: [],
    },
})
export default mongoose.model("Experience", experienceSchema);
