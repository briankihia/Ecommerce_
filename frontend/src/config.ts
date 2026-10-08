// Centralized environment & API configuration
export const API_URL =
  import.meta.env.VITE_API_URL !== undefined && import.meta.env.VITE_API_URL !== ""
    ? import.meta.env.VITE_API_URL.replace(/\/+$/, "")
    : import.meta.env.DEV
    ? "http://127.0.0.1:8000"
    : "";

export const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || "";

// Safe JSON parser that catches HTML 404 / SPA index.html catch-all responses
export async function safeFetchJson<T = any>(response: Response): Promise<T> {
  const contentType = response.headers.get("content-type");
  if (!contentType || !contentType.includes("application/json")) {
    const text = await response.text();
    if (text.trim().startsWith("<!doctype") || text.trim().startsWith("<html")) {
      throw new Error(
        `Received HTML instead of JSON (HTTP ${response.status}). If using a custom domain (DuckDNS/Nginx), make sure /api/ is reverse-proxied to the backend port 8000, or set VITE_API_URL to your backend URL.`
      );
    }
    throw new Error(`Expected JSON response but received "${contentType || 'unknown'}" (HTTP ${response.status})`);
  }
  return response.json();
}
