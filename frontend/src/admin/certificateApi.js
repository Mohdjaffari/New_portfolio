import { API_BASE_URL, resolveMediaUrl } from "../config/api";

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE_URL}/certificates${path}`, {
    credentials: "include",
    ...options,
  });
  const result = await response.json().catch(() => null);
  if (!response.ok || !result?.success) {
    const error = new Error(result?.message || `Request failed (${response.status})`);
    error.status = response.status;
    throw error;
  }
  return result.data;
}

export const getCertificates = (signal) => request("", { signal });
export const saveCertificate = (id, body) =>
  request(id ? `/${id}` : "", { method: id ? "PUT" : "POST", body });
export const deleteCertificate = (id) => request(`/${id}`, { method: "DELETE" });
export const certificateImageUrl = resolveMediaUrl;

