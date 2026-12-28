import multer from "multer";
import { mkdir, unlink } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import path from "node:path";
import { fileURLToPath } from "node:url";

const directory = fileURLToPath(new URL("../../uploads/blogs/", import.meta.url));
await mkdir(directory, { recursive: true });
const extensions = { "image/jpeg": ".jpg", "image/png": ".png", "image/webp": ".webp", "image/gif": ".gif" };
const upload = multer({
  storage: multer.diskStorage({
    destination: (_req, _file, done) => done(null, directory),
    filename: (_req, file, done) => done(null, randomUUID() + extensions[file.mimetype]),
  }),
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
  fileFilter: (_req, file, done) => {
    if (!extensions[file.mimetype]) return done(new Error("Choose a JPG, PNG, WebP, or GIF image."));
    done(null, true);
  },
}).single("cover");

export function receiveBlogCover(req, res, next) {
  upload(req, res, (error) => {
    if (error) return res.status(400).json({ success: false, message: "Cover upload failed. Use JPG, PNG, WebP, or GIF up to 5 MB." });
    next();
  });
}

export async function removeBlogCover(url) {
  if (typeof url !== "string" || !/^\/uploads\/blogs\/[a-f0-9-]{36}\.(jpg|png|webp|gif)$/i.test(url)) return;
  await unlink(path.join(directory, path.basename(url))).catch((error) => {
    if (error.code !== "ENOENT") console.warn("Could not remove blog cover:", error.message);
  });
}

export async function discardBlogUpload(file) {
  if (file?.filename) await removeBlogCover(`/uploads/blogs/${file.filename}`);
}
