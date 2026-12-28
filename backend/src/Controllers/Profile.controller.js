import mongoose from "mongoose";
import Profile from "../Models/Profile.js";
import asyncHandler from "../../Utils/asyncHandler.js";
import { removeStoredProfileImage, storeProfileImage } from "../Services/profileImageStorage.js";

// Profile sections are embedded in the profile document.
export const createProfile = asyncHandler(async (req, res) => {
  const {
    title, description, mobileNo, email, location, heroSection,
    educationSection, experienceSection, developmentAreasSection,
    skillsSection, socialMediaLinks,
  } = req.body;

  const profile = await Profile.create({
    title, description, mobileNo, email, location, heroSection,
    educationSection, experienceSection, developmentAreasSection,
    skillsSection, socialMediaLinks,
  });

  return res.status(201).json({
    success: true,
    message: "Profile created successfully",
    data: profile,
  });
});

export const getProfiles = asyncHandler(async (req, res) => {
  const profiles = await Profile.find().sort({ _id: -1 });
  return res.status(200).json({
    success: true,
    count: profiles.length,
    data: profiles,
  });
});

export const getProfileById = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({ success: false, message: "Invalid profile ID" });
  }

  const profile = await Profile.findById(id);
  if (!profile) {
    return res.status(404).json({ success: false, message: "Profile not found" });
  }

  return res.status(200).json({ success: true, data: profile });
});

// Replace the editable profile fields and embedded sections in one save.
export const updateProfile = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({ success: false, message: "Invalid profile ID" });
  }
  const profile = await Profile.findById(id);
  if (!profile) {
    return res.status(404).json({ success: false, message: "Profile not found" });
  }
  const {
    title, description, mobileNo, email, location, heroSection,
    educationSection, experienceSection, developmentAreasSection,
    skillsSection, socialMediaLinks,
  } = req.body;
  profile.set({
    title, description, mobileNo, email, location, heroSection,
    educationSection, experienceSection, developmentAreasSection,
    skillsSection, socialMediaLinks,
  });
  await profile.save();
  return res.status(200).json({
    success: true,
    message: "Profile updated successfully",
    data: profile,
  });
});

export const updateProfileImage = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ success: false, message: "Invalid profile ID" });
  }
  const profile = await Profile.findById(req.params.id);
  if (!profile) return res.status(404).json({ success: false, message: "Profile not found" });

  const image = await storeProfileImage(req.file);
  if (!image) return res.status(400).json({ success: false, message: "Choose a JPG, PNG, or WebP image." });
  const previous = profile.profileImage || profile.heroSection?.imageUrl;
  try {
    profile.profileImage = image;
    if (profile.heroSection) profile.heroSection.imageUrl = image;
    await profile.save();
  } catch (error) {
    await removeStoredProfileImage(image);
    throw error;
  }
  await removeStoredProfileImage(previous);
  return res.status(200).json({ success: true, message: "Profile image updated", data: profile });
});
