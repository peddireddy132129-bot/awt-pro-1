import express from "express";
import cors from "cors";
import compression from "compression";
import mongoose from "mongoose";
import { env, validateEnv } from "./config/env.js";
import { connectDB } from "./config/db.js";
import { ensureSeedMenu } from "./data/seedMenu.js";
import authRoutes from "./routes/authRoutes.js";
import menuRoutes from "./routes/menuRoutes.js";
import orderRoutes from "./routes/orderRoutes.js";

validateEnv();

const app = express();

const allowedOrigins = env.clientUrl
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes("*") || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      if (/^https:\/\/.*\.vercel\.app$/.test(origin) || /^http:\/\/localhost:\d+$/.test(origin)) {
        return callback(null, true);
      }
      return callback(new Error("Not allowed by CORS"));
    },
    credentials: true,
  })
);

app.use(compression());
app.use(express.json({ limit: "1mb" }));

app.get("/", (_req, res) => {
  res.json({
    name: "FreshBite Food Menu API",
    status: "running",
    environment: env.nodeEnv,
  });
});

app.get("/api/health", (_req, res) => {
  const states = ["disconnected", "connected", "connecting", "disconnecting"];
  res.json({
    status: "ok",
    environment: env.nodeEnv,
    database: states[mongoose.connection.readyState] || "unknown",
    timestamp: new Date().toISOString(),
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/menu", menuRoutes);
app.use("/api/orders", orderRoutes);

app.use((_req, res) => {
  res.status(404).json({ message: "API route not found" });
});

async function startServer() {
  try {
    await connectDB();
    await ensureSeedMenu();
  } catch (err) {
    console.error("[startup] Database connection error:", err.message);
  }

  app.listen(env.port, () => {
    console.log(`[server] FreshBite API listening on port ${env.port} (${env.nodeEnv})`);
  });
}

startServer();
