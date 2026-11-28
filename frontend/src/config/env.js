const rawApiUrl = (import.meta.env.VITE_API_URL || "http://localhost:5000/api").trim();
const cleanedUrl = rawApiUrl.replace(/\/+$/, "");
const normalizedApiUrl = cleanedUrl.endsWith("/api") ? cleanedUrl : `${cleanedUrl}/api`;

export const envConfig = {
  apiUrl: normalizedApiUrl,
  appName: import.meta.env.VITE_APP_NAME || "FreshBite",
  mode: import.meta.env.MODE,
  isProd: import.meta.env.PROD,
};
