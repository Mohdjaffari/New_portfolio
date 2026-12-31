import multer from "multer";
import { randomUUID } from "node:crypto";
import { saveMedia, deleteMedia } from "./mediaStorage.js";

const extensions = { "image/jpeg": ".jpg", "image/png": ".png", "image/webp": ".webp", "image/gif": ".gif" };
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
  fileFilter: (_req, file, done) => {
    if (!extensions[file.mimetype]) return done(new Error("Unsupported image type."));
    done(null, true);
  },
}).single("cover");

export function receiveBlogCover(req, res, next) {
  upload(req, res, async (error) => {
    if (error) return res.status(400).json({ success: false, message: "Cover upload failed. Use JPG, PNG, WebP, or GIF up to 5 MB." });
    try {
      if (req.file) {
        req.file.filename = randomUUID() + extensions[req.file.mimetype];
        await saveMedia("blogs", req.file.filename, req.file.buffer);
      }
      next();
    } catch (failure) { next(failure); }
  });
}

export async function removeBlogCover(url) {
  if (typeof url === "string" && url.startsWith("/uploads/blogs/")) await deleteMedia(url);
}

export async function discardBlogUpload(file) {
  if (file?.filename) await removeBlogCover("/uploads/blogs/" + file.filename);
}
