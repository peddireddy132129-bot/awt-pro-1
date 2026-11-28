const rawApiUrl = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

export const envConfig = {
  apiUrl: rawApiUrl.replace(/\/+$/, ""),
  appName: import.meta.env.VITE_APP_NAME || "FreshBite",
  mode: import.meta.env.MODE,
  isProd: import.meta.env.PROD,
};
