import mongoose from "mongoose";

const { Schema } = mongoose;

const projectSchema = new Schema(
  {
    title: {
      type: String,
      required: [true, "Project title is required"],
      trim: true,
      minlength: [3, "Title must be at least 3 characters"],
      maxlength: [100, "Title cannot exceed 100 characters"],
      match: [
        /^[\p{L}\p{N}][\p{L}\p{N}\s&()+,.'’:/_-]*$/u,
        "Title contains invalid characters",
      ],
    },

    description: {
      type: String,
      required: [true, "Project description is required"],
      trim: true,
      minlength: [20, "Description must be at least 20 characters"],
      maxlength: [3000, "Description cannot exceed 3000 characters"],
    },

    type: {
      type: String,
      required: [true, "Project type is required"],
      trim: true,
      lowercase: true,
      enum: {
        values: ["web", "mobile", "desktop", "full-stack", "ui-ux", "other"],
        message: "Please select a valid project type",
      },
    },

    technologies: {
      type: [
        {
          type: String,
          trim: true,
          minlength: [1, "Technology name cannot be empty"],
          maxlength: [50, "Technology name cannot exceed 50 characters"],
          match: [
            /^[\p{L}\p{N}][\p{L}\p{N} .+#/_-]*$/u,
            "Technology name contains invalid characters",
          ],
        },
      ],
      required: [true, "At least one technology is required"],
      validate: [
        {
          validator: (value) =>
            Array.isArray(value) && value.length >= 1 && value.length <= 20,
          message: "Provide between 1 and 20 technologies",
        },
        {
          validator: (value) =>
            Array.isArray(value) &&
            new Set(value.map((item) => item.toLowerCase())).size ===
              value.length,
          message: "Technologies must not contain duplicates",
        },
      ],
    },

    icon: {
      type: String,
      trim: true,
      lowercase: true,
      maxlength: [60, "Icon name cannot exceed 60 characters"],
      match: [
        /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
        "Icon must be a valid kebab-case identifier",
      ],
    },

    // Optional visual identifier, e.g. dashboard-preview.
    // Use a separate URL field if this represents a remote URL.
    visual: {
      type: String,
      trim: true,
      maxlength: [100, "Visual identifier is too long"],
      match: [
        /^[a-zA-Z0-9][a-zA-Z0-9_-]*$/,
        "Visual must be a valid identifier",
      ],
    },

    githubLink: {
      type: String,
      required: [true, "GitHub repository URL is required"],
      trim: true,
      match: [
        /^https:\/\/github\.com\/[A-Za-z0-9-]+\/[A-Za-z0-9._-]+\/?$/,
        "Enter a valid GitHub repository URL",
      ],
    },

    liveLink: {
      type: String,
      trim: true,
      default: "",
      validate: {
        validator: (value) =>
          !value ||
          /^https:\/\/[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)+(?:\:\d{1,5})?(?:[/?#][^\s]*)?$/.test(
            value,
          ),
        message: "Live link must be a valid HTTPS URL",
      },
    },

    image: {
      type: String,
      required: [true, "Project image is required"],
      trim: true,
    },
    images: { type: [String], default: [], validate: { validator: (items) => items.length <= 8, message: "A project can have up to 8 images" } },

    category: {
      type: Schema.Types.ObjectId,
      ref: "ProjectCategory",
      required: [true, "Project category is required"],
      index: true,
    },

    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Project owner is required"],
      index: true,
    },
  },
  {
    timestamps: true,
    versionKey: false,
    strict: "throw",
  },
);

// Useful for fetching a user's projects by category and newest first.
projectSchema.index({
  userId: 1,
  category: 1,
  createdAt: -1,
});

const Project = mongoose.model("Project", projectSchema);

export default Project;
