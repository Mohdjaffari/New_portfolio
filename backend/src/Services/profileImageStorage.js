import { randomUUID } from "node:crypto";
import { mkdir, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import multer from "multer";

const directory = fileURLToPath(new URL("../../uploads/ProfileImg/", import.meta.url));
const prefix = "/uploads/ProfileImg/";
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024, files: 1 } }).single("image");

export function receiveProfileImage(req, res, next) {
  upload(req, res, (error) => {
    if (error) return res.status(400).json({ success: false, message: "Image upload failed. Maximum size is 5 MB." });
    next();
  });
}

export async function storeProfileImage(file) {
  if (!file) return null;
  const bytes = file.buffer;
  let extension;
  if (bytes.length >= 8 && bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))) extension = "png";
  else if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) extension = "jpg";
  else if (bytes.length >= 12 && bytes.toString("ascii", 0, 4) === "RIFF" && bytes.toString("ascii", 8, 12) === "WEBP") extension = "webp";
  if (!extension) return null;
  await mkdir(directory, { recursive: true });
  const name = `${randomUUID()}.${extension}`;
  await writeFile(path.join(directory, name), bytes, { flag: "wx" });
  return prefix + name;
}

export async function removeStoredProfileImage(url) {
  if (typeof url !== "string" || !url.startsWith(prefix)) return;
  const name = url.slice(prefix.length);
  if (!/^[a-f0-9-]{36}\.(png|jpg|webp)$/.test(name)) return;
  try {
    await unlink(path.join(directory, name));
  } catch (error) {
    if (error.code !== "ENOENT") console.warn("Could not remove previous profile image:", error.message);
  }
}
