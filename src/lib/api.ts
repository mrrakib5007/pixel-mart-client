export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/+$/, "") ||
  "https://server-pixelmart-pro.vercel.app";


export function apiUrl(path: string): string {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  // Use same-origin relative /api path in browser so Next.js rewrites proxy cookies as first-party
  if (typeof window !== "undefined" && normalizedPath.startsWith("/api/")) {
    return normalizedPath;
  }
  return `${API_BASE_URL}${normalizedPath}`;
}
