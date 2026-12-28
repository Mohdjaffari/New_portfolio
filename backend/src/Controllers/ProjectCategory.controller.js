
import mongoose from "mongoose";
import ProjectCategory from "../Models/ProjectCategoryes.js";

// POST: Create a project category
export const createProjectCategory = async (req, res, next) => {
  try {
    const userId = req.user?._id;
    const { name } = req.body;

    // Verify authentication
    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    // Validate category name
    if (typeof name !== "string" || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: "Category name is required.",
      });
    }

    const normalizedName = name.trim().toLowerCase();

    // Check duplicate category for this user
    const existingCategory = await ProjectCategory.findOne({
      userId,
      name: normalizedName,
    });

    if (existingCategory) {
      return res.status(409).json({
        success: false,
        message: "You have already created this category.",
      });
    }

    // Create category
    const category = await ProjectCategory.create({
      name: normalizedName,
      userId,
    });

    return res.status(201).json({
      success: true,
      message: "Project category created successfully.",
      data: category,
    });
  } catch (error) {
    // Handle duplicate-key race conditions
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "You have already created this category.",
      });
    }

    // Handle Mongoose validation errors
    if (error instanceof mongoose.Error.ValidationError) {
      return res.status(400).json({
        success: false,
        message: "Category validation failed.",
        errors: Object.values(error.errors).map(
          (item) => item.message
        ),
      });
    }

    next(error);
  }
};


export const getCategory = async (req, res, next) => {
    try {
        const userId = req.user?._id;
        const categories = await ProjectCategory.find(userId ? { userId } : {}).select("name");
        res.status(200).json({
            success: true,
            message: "Project categories retrieved successfully.",
            data: categories,
        });
    } catch (error) {
        next(error);
    }
}
