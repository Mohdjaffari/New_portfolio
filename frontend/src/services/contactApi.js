import { API_BASE_URL } from "../config/api";

const api = API_BASE_URL;
export async function contactRequest(path = "", { method = "GET", body, signal } = {}) {
  const response = await fetch(`${api}/contacts${path}`, {
    method, signal, credentials: "include", ...(body ? { headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) } : {}),
  });
  const result = await response.json().catch(() => null);
  if (!response.ok || !result?.success) {
    const error = new Error(result?.message || "Unable to complete the request. Please try again.");
    error.status = response.status; throw error;
  }
  return result.data ?? result;
}
export async function signInForInbox(email, password) {
  const response = await fetch(`${api}/users/login`, { method: "POST", credentials: "include",
    headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, password }) });
  const result = await response.json().catch(() => null);
  if (!response.ok || !result?.success) throw new Error(result?.message || "Could not sign in.");
}
