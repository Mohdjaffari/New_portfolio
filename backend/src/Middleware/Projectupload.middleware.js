
import multer from "multer";
import path from "node:path";
import fs from "node:fs/promises";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";

const currentFile = fileURLToPath(import.meta.url);
const currentDirectory = path.dirname(currentFile);

const uploadDirectory = path.resolve(
  currentDirectory,
  "../../uploads/projects"
);

// Ensure the upload directory exists before accepting files.
await fs.mkdir(uploadDirectory, { recursive: true });

const extensionByMimeType = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/gif": ".gif",
};

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDirectory);
  },

  filename: (req, file, cb) => {
    const extension = extensionByMimeType[file.mimetype];
    if (!extension) {
      const error = new Error(
        "Only JPEG, PNG, WebP, and GIF images are allowed."
      );
      error.statusCode = 400;
      return cb(error);
    }

    cb(null, `${crypto.randomUUID()}${extension}`);
  },
});

const fileFilter = (req, file, cb) => {
  if (!extensionByMimeType[file.mimetype]) {
    const error = new Error(
      "Only JPEG, PNG, WebP, and GIF images are allowed."
    );

    error.statusCode = 400;
    return cb(error);
  }

  cb(null, true);
};

const projectUpload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024,
    files: 8,
  },
});

export function receiveProjectImages(req, res, next) {
  projectUpload.array("images", 8)(req, res, (error) => {
    if (!error) return next();
    const message =
      error.code === "LIMIT_FILE_SIZE"
        ? "Each project image must be 5 MB or smaller."
        : error.code === "LIMIT_FILE_COUNT" || error.code === "LIMIT_UNEXPECTED_FILE"
          ? "Upload up to 8 images under the 'images' field."
          : error.message || "Project image upload failed.";
    return res.status(400).json({ success: false, message });
  });
}

export default projectUpload;
