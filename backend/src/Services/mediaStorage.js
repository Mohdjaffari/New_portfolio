import mongoose from "mongoose";
import { mkdir, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../../uploads/", import.meta.url));
const groups = new Set(["projects", "blogs", "certificates", "ProfileImg"]);
const filenamePattern = /^[a-f0-9-]{36}\.(jpg|jpeg|png|webp|gif)$/i;
const types = { jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", webp: "image/webp", gif: "image/gif" };

function validKey(group, filename) {
  return groups.has(group) && filenamePattern.test(filename);
}

export async function saveMedia(group, filename, buffer) {
  if (!validKey(group, filename)) throw new Error("Invalid media path");
  const key = "/uploads/" + group + "/" + filename;
  if (process.env.VERCEL) {
    await mongoose.connection.db.collection("portfolio_media").replaceOne(
      { _id: key }, { _id: key, data: buffer }, { upsert: true }
    );
  } else {
    const directory = path.join(root, group);
    await mkdir(directory, { recursive: true });
    await writeFile(path.join(directory, filename), buffer, { flag: "wx" });
  }
  return key;
}

export async function deleteMedia(key) {
  if (typeof key !== "string") return;
  const parts = key.split("/");
  if (parts.length !== 4 || parts[1] !== "uploads" || !validKey(parts[2], parts[3])) return;
  try {
    if (process.env.VERCEL) {
      await mongoose.connection.db.collection("portfolio_media").deleteOne({ _id: key });
    } else {
      await unlink(path.join(root, parts[2], parts[3]));
    }
  } catch (error) {
    if (error.code !== "ENOENT") console.warn("Could not remove media:", error.message);
  }
}

export async function serveStoredMedia(req, res, next) {
  if (!process.env.VERCEL) return next();
  const parts = req.path.split("/");
  if (parts.length !== 3 || !validKey(parts[1], parts[2])) return next();
  try {
    const { connectDatabase } = await import("./database.js");
    await connectDatabase();
    const item = await mongoose.connection.db.collection("portfolio_media").findOne({
      _id: "/uploads/" + parts[1] + "/" + parts[2]
    });
    if (!item) return res.sendStatus(404);
    const bytes = Buffer.isBuffer(item.data) ? item.data : item.data.buffer;
    return res.type(types[parts[2].split(".").pop().toLowerCase()]).send(Buffer.from(bytes));
  } catch (error) {
    next(error);
  }
}
