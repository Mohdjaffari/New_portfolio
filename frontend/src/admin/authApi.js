import { API_BASE_URL } from "../config/api";

const apiBase = API_BASE_URL;

export function getSafeAdminRedirect(from) {
  if (!from || typeof from !== "object") return "/admin";
  const pathname = typeof from.pathname === "string" ? from.pathname : "";
  const search = typeof from.search === "string" ? from.search : "";
  const hash = typeof from.hash === "string" ? from.hash : "";

  if (!pathname.startsWith("/admin") || pathname.startsWith("/admin/login") || pathname.startsWith("//")) {
    return "/admin";
  }

  return `${pathname}${search}${hash}`;
}

async function parseJsonSafe(response) {
  return response.json().catch(() => null);
}

export async function getCurrentSession(signal) {
  const response = await fetch(`${apiBase}/users/me`, {
    method: "GET",
    credentials: "include",
    headers: { Accept: "application/json" },
    signal,
  });

  if (response.status === 401) {
    return null;
  }

  const result = await parseJsonSafe(response);
  if (!response.ok || !result?.success || !result?.user) {
    const error = new Error(result?.message || "Unable to verify your session. Please try again.");
    error.status = response.status;
    throw error;
  }

  return result.user;
}

export async function signIn({ email, password }) {
  const response = await fetch(`${apiBase}/users/login`, {
    method: "POST",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify({
      email: email.trim(),
      password,
    }),
  });

  const result = await parseJsonSafe(response);
  if (!response.ok || !result?.success || !result?.user) {
    const error = new Error(result?.message || "Invalid email or password.");
    error.status = response.status;
    throw error;
  }

  return result.user;
}

export async function signOut() {
  const response = await fetch(`${apiBase}/users/logout`, {
    method: "POST",
    credentials: "include",
    headers: { Accept: "application/json" },
  });

  const result = await parseJsonSafe(response);
  if (!response.ok || !result?.success) {
    const error = new Error(result?.message || "Could not sign out cleanly.");
    error.status = response.status;
    throw error;
  }

  return true;
}

