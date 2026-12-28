import { API_BASE_URL, resolveMediaUrl } from "../config/api";

const api = API_BASE_URL;

async function request(path, options = {}) {
  const response = await fetch(`${api}${path}`, { credentials: "include", ...options });
  const result = await response.json().catch(() => null);
  if (!response.ok || !result?.success) {
    throw new Error(result?.message || `Request failed (${response.status})`);
  }
  return result.data;
}

export const getProjects = (signal) => request("/projects/projects", { signal });
export const getCategories = (signal) => request("/project-categories/category", { signal });
export const createProject = (body) => request("/projects/create-project", { method: "POST", body });
export const updateProject = (id, body) => request(`/projects/projects/${id}`, { method: "PUT", body });
export const deleteProject = (id) => request(`/projects/projects/${id}`, { method: "DELETE" });
export const createCategory = (name) => request("/project-categories/create-category", {
  method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name }),
});

export const projectImageUrl = resolveMediaUrl;
