import { PROFILE_API_BASE_URL, resolveMediaUrl } from "../config/api";

export const profileApiBase = PROFILE_API_BASE_URL;

export async function getProfileList(signal) {
  const response = await fetch(`${profileApiBase}/profiles`, { signal });
  const result = await response.json().catch(() => null);
  if (!response.ok || !result?.success) throw new Error(result?.message || "Could not load profiles.");
  return result.data;
}

export const profileImageUrl = resolveMediaUrl;
