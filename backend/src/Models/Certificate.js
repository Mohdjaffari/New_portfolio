import mongoose from "mongoose";

const { Schema } = mongoose;

const urlPattern = /^https?:\/\/[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)+(?::\d{1,5})?(?:[/?#][^\s]*)?$/;

const certificateSchema = new Schema(
  {
    title: {
      type: String,
      required: [true, "Certificate or achievement title is required"],
      trim: true,
      minlength: [3, "Title must be at least 3 characters"],
      maxlength: [120, "Title cannot exceed 120 characters"],
    },

    issuer: {
      type: String,
      required: [true, "Issuing organization is required"],
      trim: true,
      minlength: [2, "Issuer must be at least 2 characters"],
      maxlength: [100, "Issuer cannot exceed 100 characters"],
    },

    kind: {
      type: String,
      enum: {
        values: ["certificate", "achievement"],
        message: "Type must be either certificate or achievement",
      },
      default: "certificate",
      index: true,
    },

    category: {
      type: String,
      trim: true,
      maxlength: [60, "Category cannot exceed 60 characters"],
      default: "General",
    },

    issueDate: {
      type: Date,
      required: [true, "Issue date is required"],
      index: true,
    },

    durationMonths: {
      type: Number,
      default: 0,
      min: [0, "Duration months cannot be negative"],
      max: [120, "Duration months cannot exceed 120"],
    },

    durationDays: {
      type: Number,
      default: 0,
      min: [0, "Duration days cannot be negative"],
      max: [365, "Duration days cannot exceed 365"],
    },

    expiryDate: {
      type: Date,
      default: null,
    },

    doesNotExpire: {
      type: Boolean,
      default: true,
    },

    credentialId: {
      type: String,
      trim: true,
      maxlength: [100, "Credential ID cannot exceed 100 characters"],
      default: "",
    },

    credentialUrl: {
      type: String,
      trim: true,
      default: "",
      validate: {
        validator: (value) => !value || urlPattern.test(value),
        message: "Credential URL must start with http:// or https://",
      },
    },

    description: {
      type: String,
      trim: true,
      maxlength: [800, "Description cannot exceed 800 characters"],
      default: "",
    },

    skills: {
      type: [String],
      default: [],
      set: (skills) =>
        Array.isArray(skills)
          ? [
              ...new Set(
                skills
                  .map((skill) => String(skill).trim())
                  .filter(Boolean)
                  .slice(0, 12),
              ),
            ]
          : [],
      validate: {
        validator: (items) =>
          Array.isArray(items) &&
          items.length <= 12 &&
          items.every((item) => item.length <= 40),
        message: "Provide up to 12 skills (40 characters max each)",
      },
    },

    image: {
      type: String,
      trim: true,
      default: "",
    },

    featured: {
      type: Boolean,
      default: false,
      index: true,
    },

    displayOrder: {
      type: Number,
      default: 0,
      min: [0, "Display order must be 0 or greater"],
      max: [9999, "Display order cannot exceed 9999"],
    },

    status: {
      type: String,
      enum: {
        values: ["published", "draft"],
        message: "Status must be published or draft",
      },
      default: "published",
      index: true,
    },

    createdBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

certificateSchema.index({
  status: 1,
  featured: -1,
  displayOrder: 1,
  issueDate: -1,
});

const Certificate = mongoose.model("Certificate", certificateSchema);

export default Certificate;

