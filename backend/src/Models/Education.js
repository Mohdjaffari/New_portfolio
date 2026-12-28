import mongoose from "mongoose";
const { Schema } = mongoose;
const educationSchema = new Schema({

    institution: {
      type: String,
      required: true,
      trim: true,
      maxlength: 150,
    },

    degree: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },

    fieldOfStudy: {
      type: String,
      trim: true,
      maxlength: 100,
    },

    startDate: Date,

    endDate: Date,

    currentlyStudying: {
      type: Boolean,
      default: false,
    },

    description: {
      type: String,
      trim: true,
      maxlength: 500,
    },
})

export default mongoose.model("Education", educationSchema);
