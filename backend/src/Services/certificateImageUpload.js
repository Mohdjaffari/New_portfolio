import { randomUUID } from "node:crypto";
import { mkdir, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import multer from "multer";

const currentDirectory = path.dirname(fileURLToPath(import.meta.url));
export const certificatesUploadDirectory = path.resolve(
  currentDirectory,
  "../../uploads/certificates",
);
const prefix = "/uploads/certificates/";

await mkdir(certificatesUploadDirectory, { recursive: true });

const allowedMimeTypes = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "image/gif",
]);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
  fileFilter: (_req, file, done) => {
    if (!allowedMimeTypes.has(file.mimetype)) {
      const error = new Error("Choose a JPG, PNG, WebP, or GIF image.");
      error.code = "UNSUPPORTED_FILE_TYPE";
      return done(error);
    }
    return done(null, true);
  },
}).single("image");

export function receiveCertificateImage(req, res, next) {
  upload(req, res, (error) => {
    if (!error) return next();

    let message = "Image upload failed. Choose a JPG, PNG, WebP, or GIF up to 5 MB.";
    if (error.code === "LIMIT_FILE_SIZE") {
      message = "Image is too large. Maximum allowed size is 5 MB.";
    } else if (error.code === "LIMIT_UNEXPECTED_FILE") {
      message = "Upload a single certificate image under the 'image' field.";
    } else if (error.code === "UNSUPPORTED_FILE_TYPE") {
      message = error.message;
    }

    return res.status(400).json({ success: false, message });
  });
}

function detectExtension(buffer) {
  if (!buffer) return null;
  if (
    buffer.length >= 8 &&
    buffer.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))
  ) {
    return "png";
  }
  if (buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return "jpg";
  }
  if (
    buffer.length >= 12 &&
    buffer.toString("ascii", 0, 4) === "RIFF" &&
    buffer.toString("ascii", 8, 12) === "WEBP"
  ) {
    return "webp";
  }
  if (buffer.length >= 6) {
    const header = buffer.toString("ascii", 0, 6);
    if (header === "GIF87a" || header === "GIF89a") return "gif";
  }
  return null;
}

export async function storeCertificateImage(file) {
  if (!file) return null;
  const extension = detectExtension(file.buffer);
  if (!extension) {
    return {
      error: "Unsupported or corrupted image file. Upload a valid JPG, PNG, WebP, or GIF.",
    };
  }
  await mkdir(certificatesUploadDirectory, { recursive: true });
  const filename = `${randomUUID()}.${extension}`;
  const destination = path.join(certificatesUploadDirectory, filename);
  await writeFile(destination, file.buffer, { flag: "wx" });
  return { path: prefix + filename, filename, destination };
}

export async function removeCertificateImage(url) {
  if (typeof url !== "string" || !url.startsWith(prefix)) return;
  const filename = url.slice(prefix.length);
  if (!/^[a-f0-9-]{36}\.(png|jpg|webp|gif)$/.test(filename)) return;
  await unlink(path.join(certificatesUploadDirectory, filename)).catch((error) => {
    if (error.code !== "ENOENT") {
      console.warn("Could not remove certificate image:", error.message);
    }
  });
}
