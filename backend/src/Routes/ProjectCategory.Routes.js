
import { Router } from "express";

import {
  createProjectCategory,
  getCategory
} from "../Controllers/ProjectCategory.controller.js";

import { protect } from "../Middleware/AuthMiddleware.js";

const router = Router();
router.get("/category", getCategory);


// Create a category for the authenticated user
router.post("/create-category", protect, createProjectCategory);

export default router;
