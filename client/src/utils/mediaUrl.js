const BACKEND_ORIGIN = (
  import.meta.env.VITE_API_URL || "http://localhost:5000/api"
).replace(/\/api\/?$/, "");

export const resolveMediaUrl = (url = "") => {
  if (!url) return "";
  if (url.startsWith("http://localhost:5000")) {
    return url.replace("http://localhost:5000", BACKEND_ORIGIN);
  }
  if (url.startsWith("/uploads")) {
    return `${BACKEND_ORIGIN}${url}`;
  }
  return url;
};