import { Router } from "express";

import {
  createProfile,
  getProfiles,
  getProfileById,
  updateProfile,
  updateProfileImage,
} from "../Controllers/Profile.controller.js";

import {
  validateCreateProfile,
} from "../Middleware/ProfileValidation.middleware.js";
import { receiveProfileImage } from "../Services/profileImageStorage.js";
import { protect } from "../Middleware/AuthMiddleware.js";

const router = Router();

// Create profile
router.post(
  "/create-profile",
  protect,
  validateCreateProfile,
  createProfile
);

// Get all profiles
router.get(
  "/profiles",
  getProfiles
);

// Get profile by ID
router.get(
  "/profiles/:id",
  getProfileById
);

router.put("/profiles/:id", protect, validateCreateProfile, updateProfile);
router.post("/profiles/:id/image", protect, receiveProfileImage, updateProfileImage);

export default router;
