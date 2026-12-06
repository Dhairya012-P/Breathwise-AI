import mongoose from "mongoose";
import type { MongoMemoryServer } from "mongodb-memory-server";
import { env } from "../config/env.js";

export type DatabaseMode = "configured-uri" | "memory-dev-fallback" | "disconnected";

let memoryServer: MongoMemoryServer | null = null;
let currentMode: DatabaseMode = "disconnected";

/**
 * Connects Mongoose to the configured MONGODB_URI, or starts an explicit
 * in-memory MongoDB fallback in non-production environments when no URI is set.
 */
export async function connectDatabase(): Promise<{ mode: DatabaseMode }> {
  if (mongoose.connection.readyState === 1) {
    return { mode: currentMode };
  }

  if (env.MONGODB_URI.length > 0) {
    await mongoose.connect(env.MONGODB_URI, {
      serverSelectionTimeoutMS: 8000,
    });
    currentMode = "configured-uri";
    return { mode: currentMode };
  }

  if (env.NODE_ENV === "production") {
    throw new Error("MONGODB_URI is required when NODE_ENV is 'production'.");
  }

  const { MongoMemoryServer: MemoryServer } = await import("mongodb-memory-server");
  memoryServer = await MemoryServer.create({
    instance: { dbName: "breathewise_dev" },
  });

  await mongoose.connect(memoryServer.getUri(), {
    dbName: "breathewise_dev",
  });
  currentMode = "memory-dev-fallback";
  return { mode: currentMode };
}

/**
 * Returns live Mongoose connection state and active mode for health checks.
 */
export function getDatabaseStatus() {
  const readyState = mongoose.connection.readyState;
  return {
    connected: readyState === 1,
    readyState,
    mode: readyState === 1 ? currentMode : "disconnected",
    name: mongoose.connection.name || null,
  };
}

/**
 * Gracefully disconnects Mongoose and stops any in-memory dev instance.
 */
export async function disconnectDatabase(): Promise<void> {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
  currentMode = "disconnected";
}
