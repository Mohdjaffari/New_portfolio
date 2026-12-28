import { API_BASE_URL } from "../config/api";

const api = API_BASE_URL;

export function getBlogVisitor() {
  try {
    const key = "portfolio-blog-visitor";
    let id = localStorage.getItem(key);
    if (!id) {
      const bytes = crypto.getRandomValues(new Uint8Array(16));
      bytes[6] = (bytes[6] & 15) | 64;
      bytes[8] = (bytes[8] & 63) | 128;
      const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
      id = `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
      localStorage.setItem(key, id);
    }
    return id;
  } catch { return null; }
}

export async function getLikeStates(visitor, ids, signal) {
  const groups = [];
  for (let i = 0; i < ids.length; i += 500) groups.push(ids.slice(i, i + 500));
  const results = await Promise.all(groups.map(async (group) => {
    const response = await fetch(`${api}/blogs/engagement/states`, {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ visitor, ids: group }), signal,
    });
    const result = await response.json();
    if (!response.ok || !result.success) throw new Error(result.message || "Could not load likes.");
    return result.data;
  }));
  return results.flat();
}

export async function shareArticle(post) {
  const url = new URL(`/blogs/${encodeURIComponent(post.slug || post._id)}`, window.location.origin).href;
  if (navigator.share) {
    try { await navigator.share({ title: post.title, url }); return "Shared"; }
    catch (error) { if (error.name === "AbortError") return ""; }
  }
  try { await navigator.clipboard.writeText(url); return "Link copied"; }
  catch { return url; }
}
