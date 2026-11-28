import mongoose from "mongoose";
import { env } from "./env.js";

/**
 * Connect to MongoDB Atlas using Mongoose.
 */
export async function connectDB() {
  if (!env.mongodbUri) {
    throw new Error("MONGODB_URI is not defined in environment variables.");
  }

  mongoose.set("strictQuery", true);
  const conn = await mongoose.connect(env.mongodbUri, {
    serverSelectionTimeoutMS: 10000,
  });

  console.log(`[db] Connected to MongoDB: ${conn.connection.host}/${conn.connection.name}`);
  return conn;
}
