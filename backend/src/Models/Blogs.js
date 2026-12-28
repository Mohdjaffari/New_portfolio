
import mongoose from "mongoose";

const { Schema } = mongoose;

// Reusable schema for blog content sections
const blogContentSchema = new Schema(
  {
    heading: {
      type: String,
      required: [true, "Section heading is required"],
      trim: true,
      maxlength: [150, "Heading cannot exceed 150 characters"],
    },

    paragraphs: {
      type: [String],
      required: [true, "Section paragraphs are required"],
      validate: {
        validator: (paragraphs) =>
          Array.isArray(paragraphs) &&
          paragraphs.length > 0 &&
          paragraphs.every(
            (paragraph) =>
              typeof paragraph === "string" &&
              paragraph.trim().length >= 1
          ),
        message: "Each content section must contain valid paragraphs",
      },
    },
  },
  { _id: false }
);

// Main blog schema
const blogSchema = new Schema(
  {
    // Blog card information
    title: {
      type: String,
      required: [true, "Blog title is required"],
      trim: true,
      minlength: [3, "Blog title must be at least 3 characters"],
      maxlength: [100, "Blog title cannot exceed 100 characters"],
    },

    slug: {
      type: String,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },

    excerpt: {
      type: String,
      required: [true, "Blog excerpt is required"],
      trim: true,
      minlength: [10, "Excerpt must be at least 10 characters"],
      maxlength: [300, "Excerpt cannot exceed 300 characters"],
    },

    // Reference to your Category collection
    category: {
      type: Schema.Types.ObjectId,
      ref: "Category",
      required: [true, "Blog category is required"],
      index: true,
    },

    // Publication information
    publishedAt: {
      type: Date,
      default: null,
      index: true,
    },

    readingTime: {
      type: Number,
      default: 1,
      min: [1, "Reading time must be at least 1 minute"],
    },

    // Blog card configuration
    featured: {
      type: Boolean,
      default: false,
      index: true,
    },

    icon: {
      type: String,
      default: "FileText",
      trim: true,
    },

    theme: {
      type: String,
      enum: [
        "purple",
        "blue",
        "green",
        "orange",
        "pink",
        "dark",
      ],
      default: "purple",
    },

    // Searchable blog tags
    tags: {
      type: [String],
      default: [],
      set: (tags) =>
        [...new Set(
          tags.map((tag) => tag.trim()).filter(Boolean)
        )],
    },

    // Full article content
    content: {
      type: [blogContentSchema],
      required: [true, "Blog content is required"],
      validate: {
        validator: (sections) =>
          Array.isArray(sections) && sections.length > 0,
        message: "A blog must contain at least one content section",
      },
    },

    // Publishing workflow
    status: {
      type: String,
      enum: ["draft", "published", "archived"],
      default: "draft",
      index: true,
    },

    // Optional cover image URL
    coverImage: {
      type: String,
      default: "",
      trim: true,
    },

    // Author account
    author: {
      type: Schema.Types.ObjectId,
      ref: "User",
      default: null,
      index: true,
    },

    // SEO fields
    metaTitle: {
      type: String,
      trim: true,
      maxlength: [70, "Meta title cannot exceed 70 characters"],
    },

    metaDescription: {
      type: String,
      trim: true,
      maxlength: [160, "Meta description cannot exceed 160 characters"],
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

// Generate a URL-friendly slug from the title
blogSchema.pre("validate", function () {
  if (typeof this.title === "string" && (this.isNew || !this.slug)) {
    this.slug = this.title
      .toLowerCase()
      .normalize("NFKD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || this._id.toString();
  }
});

// Calculate estimated reading time from article content
blogSchema.pre("validate", function () {
  if (this.isModified("content")) {
    const text = this.content
      .map((section) =>
        [section.heading, ...section.paragraphs].join(" ")
      )
      .join(" ");

    const wordCount = text.trim()
      ? text.trim().split(/\s+/).length
      : 0;

    this.readingTime = Math.max(
      1,
      Math.ceil(wordCount / 200)
    );
  }
});

// Useful indexes for blog listing and filtering
blogSchema.index({ status: 1, publishedAt: -1 });
blogSchema.index({ category: 1, status: 1 });
blogSchema.index({ featured: 1, status: 1, publishedAt: -1 });
blogSchema.index({ tags: 1 });

const Blog = mongoose.model("Blog", blogSchema);

export default Blog;
