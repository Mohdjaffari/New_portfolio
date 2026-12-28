import mongoose from "mongoose";
import Certificate from "../Models/Certificate.js";
import {
  removeCertificateImage,
  storeCertificateImage,
} from "../Services/certificateImageUpload.js";

function reportError(error, res, next) {
  if (error instanceof mongoose.Error.ValidationError || error instanceof mongoose.Error.CastError) {
    const firstMessage = error.errors
      ? Object.values(error.errors)[0]?.message
      : error.message;
    return res.status(400).json({
      success: false,
      message: firstMessage || "Validation failed.",
    });
  }
  if (error instanceof SyntaxError) {
    return res.status(400).json({
      success: false,
      message: "Invalid request payload.",
    });
  }
  return next(error);
}

function parseSkills(value) {
  if (value === undefined || value === null || value === "") return [];
  if (Array.isArray(value)) return value;
  if (typeof value === "string") {
    const trimmed = value.trim();
    if (!trimmed) return [];
    if (trimmed.startsWith("[")) {
      const parsed = JSON.parse(trimmed);
      if (!Array.isArray(parsed)) throw new SyntaxError("Skills must be an array.");
      return parsed;
    }
    return trimmed.split(",");
  }
  throw new SyntaxError("Invalid skills format.");
}

function parseBoolean(value, fallback = false) {
  if (value === undefined || value === null || value === "") return fallback;
  if (typeof value === "boolean") return value;
  if (value === "true" || value === "1") return true;
  if (value === "false" || value === "0") return false;
  return fallback;
}

function parseDate(value) {
  if (!value || (typeof value === "string" && !value.trim())) return null;
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return "INVALID";
  return parsed;
}

const sortSpec = { featured: -1, displayOrder: 1, issueDate: -1, createdAt: -1 };

export async function listPublishedCertificates(_req, res, next) {
  try {
    const items = await Certificate.find({ status: "published" })
      .sort(sortSpec)
      .lean();
    return res.json({ success: true, count: items.length, data: items });
  } catch (error) {
    return reportError(error, res, next);
  }
}

export async function listCertificates(_req, res, next) {
  try {
    const items = await Certificate.find().sort(sortSpec).lean();
    return res.json({ success: true, count: items.length, data: items });
  } catch (error) {
    return reportError(error, res, next);
  }
}

async function writeCertificate(req, res, next, editing) {
  let saved = false;
  let newlyStoredPath = null;

  try {
    let certificate;
    if (editing) {
      if (!mongoose.isValidObjectId(req.params.id)) {
        return res.status(400).json({ success: false, message: "Invalid certificate ID." });
      }
      certificate = await Certificate.findById(req.params.id);
      if (!certificate) {
        return res.status(404).json({ success: false, message: "Certificate not found." });
      }
    } else {
      certificate = new Certificate({ createdBy: req.user?._id ?? null });
    }

    const issueDate = parseDate(req.body.issueDate);
    if (!issueDate || issueDate === "INVALID") {
      return res.status(400).json({ success: false, message: "Enter a valid issue date." });
    }

    const durationMonths =
      req.body.durationMonths === undefined || req.body.durationMonths === ""
        ? 0
        : Number(req.body.durationMonths);
    if (!Number.isInteger(durationMonths) || durationMonths < 0 || durationMonths > 120) {
      return res.status(400).json({
        success: false,
        message: "Course duration months must be a whole number between 0 and 120.",
      });
    }

    const durationDays =
      req.body.durationDays === undefined || req.body.durationDays === ""
        ? 0
        : Number(req.body.durationDays);
    if (!Number.isInteger(durationDays) || durationDays < 0 || durationDays > 365) {
      return res.status(400).json({
        success: false,
        message: "Course duration days must be a whole number between 0 and 365.",
      });
    }

    const orderNum =
      req.body.displayOrder === undefined || req.body.displayOrder === ""
        ? certificate.displayOrder || 0
        : Number(req.body.displayOrder);
    if (!Number.isInteger(orderNum) || orderNum < 0 || orderNum > 9999) {
      return res.status(400).json({
        success: false,
        message: "Display order must be a whole number between 0 and 9999.",
      });
    }

    const previousImage = certificate.image;
    const removeExisting = parseBoolean(req.body.removeImage, false);

    if (req.file) {
      const stored = await storeCertificateImage(req.file);
      if (stored?.error) {
        return res.status(400).json({ success: false, message: stored.error });
      }
      newlyStoredPath = stored?.path || null;
    }

    const skills = parseSkills(req.body.skills);

    certificate.set({
      title: req.body.title,
      issuer: req.body.issuer,
      kind: req.body.kind || "certificate",
      category: (req.body.category || "").trim() || "General",
      issueDate,
      durationMonths,
      durationDays,
      credentialId: req.body.credentialId || "",
      credentialUrl: req.body.credentialUrl || "",
      description: req.body.description || "",
      skills,
      featured: parseBoolean(req.body.featured, false),
      displayOrder: orderNum,
      status: req.body.status || "published",
    });

    if (newlyStoredPath) {
      certificate.image = newlyStoredPath;
    } else if (removeExisting) {
      certificate.image = "";
    }

    await certificate.save();
    saved = true;

    if (previousImage && previousImage !== certificate.image) {
      await removeCertificateImage(previousImage);
    }

    return res.status(editing ? 200 : 201).json({
      success: true,
      message: editing ? "Certificate updated successfully." : "Certificate added successfully.",
      data: certificate,
    });
  } catch (error) {
    if (!saved && newlyStoredPath) {
      await removeCertificateImage(newlyStoredPath);
    }
    return reportError(error, res, next);
  }
}

export const createCertificate = (req, res, next) => writeCertificate(req, res, next, false);
export const updateCertificate = (req, res, next) => writeCertificate(req, res, next, true);

export async function deleteCertificate(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: "Invalid certificate ID." });
    }
    const certificate = await Certificate.findByIdAndDelete(req.params.id);
    if (!certificate) {
      return res.status(404).json({ success: false, message: "Certificate not found." });
    }
    await removeCertificateImage(certificate.image);
    return res.json({ success: true, message: "Certificate deleted." });
  } catch (error) {
    return reportError(error, res, next);
  }
}

