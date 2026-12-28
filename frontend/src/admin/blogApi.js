import { API_BASE_URL, resolveMediaUrl } from "../config/api";

const base = API_BASE_URL;

async function request(path, options = {}) {
  const response = await fetch(`${base}/blogs${path}`, { credentials: "include", ...options });
  const result = await response.json().catch(() => null);
  if (!response.ok || !result?.success) throw new Error(result?.message || `Request failed (${response.status})`);
  return result.data;
}

export const getBlogs = (signal) => request("", { signal });
export const getBlogComments = (signal) => request("/comments", { signal });
export const deleteBlogComment = (id) => request(`/comments/${id}`, { method: "DELETE" });
export const getBlogCategories = (signal) => request("/categories", { signal });
export const saveBlog = (id, body) => request(id ? `/${id}` : "", { method: id ? "PUT" : "POST", body });
export const deleteBlog = (id) => request(`/${id}`, { method: "DELETE" });
export const createBlogCategory = (name) => request("/categories", {
  method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name }),
});
export const coverUrl = resolveMediaUrl;
