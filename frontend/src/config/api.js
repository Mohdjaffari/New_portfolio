const DEFAULT_API_BASE = "http://localhost:3000/api";

function stripTrailingSlash(value) {
  return String(value || "").replace(/\/+$/, "");
}

export const API_BASE_URL = stripTrailingSlash(
  import.meta.env.VITE_API_URL ||
    import.meta.env.VITE_PROJECT_API_BASE_URL ||
    DEFAULT_API_BASE,
);

export const PROFILE_API_BASE_URL = stripTrailingSlash(
  import.meta.env.VITE_API_BASE_URL || `${API_BASE_URL}/v1`,
);

export function resolveMediaUrl(value) {
  if (!value) return "";
  return value.startsWith("/") ? new URL(value, `${API_BASE_URL}/`).href : value;
}

