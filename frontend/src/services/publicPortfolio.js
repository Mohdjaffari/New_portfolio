import { useQuery } from "@tanstack/react-query";
import { Code2, Globe, Monitor, Smartphone } from "lucide-react";
import { API_BASE_URL, PROFILE_API_BASE_URL, resolveMediaUrl } from "../config/api";

const api = API_BASE_URL;
const profileApi = PROFILE_API_BASE_URL;

async function fetchData(url, signal) {
  const response = await fetch(url, { signal });
  const result = await response.json().catch(() => null);
  if (!response.ok || !result?.success) throw new Error(result?.message || "Portfolio content is unavailable.");
  return result.data;
}

export async function blogRequest(path, { method = "GET", body, signal } = {}) {
  const response = await fetch(`${api}/blogs/articles/${path}`, {
    method, signal, ...(body ? { headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) } : {}),
  });
  const result = await response.json().catch(() => null);
  if (!response.ok || !result?.success) throw new Error(result?.message || "Article request failed. Please try again.");
  return result.data;
}

const options = { staleTime: 60000, retry: 1, refetchOnWindowFocus: false };
export function usePublicProfile() {
  const query = useQuery({ queryKey: ["public-profile"], queryFn: ({ signal }) => fetchData(profileApi + "/profiles", signal), ...options });
  return { ...query, profile: query.data?.[0] ?? null };
}
export function usePublicProjects() {
  return useQuery({ queryKey: ["public-projects"], queryFn: ({ signal }) => fetchData(api + "/projects/projects", signal), ...options });
}
export function usePublicBlogs() {
  return useQuery({ queryKey: ["public-blogs"], queryFn: ({ signal }) => fetchData(api + "/blogs/published", signal), ...options });
}
export function usePublicCertificates() {
  return useQuery({ queryKey: ["public-certificates"], queryFn: ({ signal }) => fetchData(api + "/certificates/published", signal), ...options });
}
export const mediaUrl = resolveMediaUrl;
export function projectCardData(project) {
  const type = project.type || "other";
  const category = type === "mobile" ? "Mobile" : type === "desktop" ? "Desktop" : "Web";
  return {
    ...project, id: project._id, category, categoryName: project.category?.name || "",
    type: type === "full-stack" ? "Full-stack" : type === "ui-ux" ? "UI / UX" : type[0].toUpperCase() + type.slice(1),
    icon: category === "Mobile" ? Smartphone : category === "Desktop" ? Monitor : type === "other" ? Code2 : Globe,
    image: mediaUrl(project.image), github: project.githubLink, live: project.liveLink,
    images: (project.images || []).map(mediaUrl),
    technologies: project.technologies || [],
  };
}
export function formatPeriod(start, end, current) {
  const format = (value) => {
    if (!value) return "";
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? "" : new Intl.DateTimeFormat(undefined, { month: "short", year: "numeric", timeZone: "UTC" }).format(date);
  };
  return [format(start), current ? "Present" : format(end)].filter(Boolean).join(" — ");
}
