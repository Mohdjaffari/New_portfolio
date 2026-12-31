import multer from "multer";
import { randomUUID } from "node:crypto";
import { saveMedia, deleteMedia } from "../Services/mediaStorage.js";

const extensions = { "image/jpeg": ".jpg", "image/png": ".png", "image/webp": ".webp", "image/gif": ".gif" };
const projectUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 8 },
  fileFilter: (_req, file, done) => {
    if (!extensions[file.mimetype]) return done(new Error("Only JPEG, PNG, WebP, and GIF images are allowed."));
    done(null, true);
  },
});

export function receiveProjectImages(req, res, next) {
  projectUpload.array("images", 8)(req, res, async (error) => {
    if (error) return res.status(400).json({ success: false, message: error.code === "LIMIT_FILE_SIZE"
      ? "Each project image must be 5 MB or smaller." : error.message });
    const saved = [];
    try {
      for (const file of req.files || []) {
        file.filename = randomUUID() + extensions[file.mimetype];
        saved.push(await saveMedia("projects", file.filename, file.buffer));
      }
      next();
    } catch (failure) {
      await Promise.all(saved.map(deleteMedia));
      next(failure);
    }
  });
}

export default projectUpload;
