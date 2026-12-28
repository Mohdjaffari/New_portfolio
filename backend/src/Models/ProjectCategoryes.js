
import mongoose from "mongoose";

const { Schema } = mongoose;

const projectCategorySchema = new Schema(
    {
        name: {
            type: String,
            required: [true, "Category name is required"],
            trim: true,
            minlength: [2, "Category name must be at least 2 characters"],
            maxlength: [50, "Category name cannot exceed 50 characters"],
            lowercase: true,
            match: [
                /^[\p{L}\p{N}][\p{L}\p{N}\s&_-]*$/u,
                "Category name contains invalid characters",
            ],
        },

        userId: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: [true, "Category owner is required"],
            index: true,
        },
    },
    {
        timestamps: true,
        versionKey: false,
        strict: "throw",
    }
);

// A user can create each category name only once.
projectCategorySchema.index(
    { userId: 1, name: 1 },
    { unique: true }
);

const ProjectCategory = mongoose.model(
    "ProjectCategory",
    projectCategorySchema
);

export default ProjectCategory;
