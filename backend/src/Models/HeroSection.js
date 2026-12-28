import mongoose from "mongoose";
const { Schema } = mongoose;
const heroSectionSchema = new Schema({
    mainTitle: {
      type: String,
      required: true,
      trim: true,
      minlength: 3,
      maxlength: 100,
    },

    subtitle: {
      type: String,
      required: true,
      trim: true,
      minlength: 5,
      maxlength: 250,
    },

    stack: {
      type: String,
        required: true,
    },
    imageUrl:{
        type: String,
        required: true,
    }
  },
);
export default mongoose.model("HeroSection", heroSectionSchema);
