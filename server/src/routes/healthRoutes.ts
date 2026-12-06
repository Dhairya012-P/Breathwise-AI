import { Router } from "express";
import { env } from "../config/env.js";
import { getDatabaseStatus } from "../db/connect.js";

export const healthRouter = Router();

/**
 * Reports API readiness and real MongoDB connection metadata.
 */
healthRouter.get("/", (_req, res) => {
  const db = getDatabaseStatus();
  const isHealthy = db.connected;

  res.status(isHealthy ? 200 : 503).json({
    status: isHealthy ? "ok" : "degraded",
    service: "breathewise-api",
    environment: env.NODE_ENV,
    db,
    timestamp: new Date().toISOString(),
  });
});
