import { API_BASE_URL } from "../config/api";

const base = API_BASE_URL;
export async function getDashboard(signal) {
  const response = await fetch(`${base}/dashboard`, { signal, credentials: "include" });
  const result = await response.json().catch(() => null);
  if (!response.ok || !result?.success) throw new Error(result?.message || "Could not load dashboard.");
  return result.data;
}
