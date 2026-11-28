import dotenv from "dotenv";

dotenv.config();

/**
 * Centralized environment configuration with validation and safe defaults.
 */
export const env = {
  nodeEnv: process.env.NODE_ENV || "development",
  port: Number(process.env.PORT) || 5000,
  mongodbUri: process.env.MONGODB_URI || "",
  jwtSecret: process.env.JWT_SECRET || "freshbite-dev-secret-change-in-prod",
  clientUrl: process.env.CLIENT_URL || "http://localhost:5173",
};

export function validateEnv() {
  const missing = [];
  if (!env.mongodbUri) missing.push("MONGODB_URI");
  if (env.nodeEnv === "production" && (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 16)) {
    missing.push("JWT_SECRET (16+ chars recommended in production)");
  }

  if (missing.length > 0) {
    console.warn(`[env] Warning - missing/weak variables: ${missing.join(", ")}`);
  }
}
