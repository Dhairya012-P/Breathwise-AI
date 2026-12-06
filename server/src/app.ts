import cors from "cors";
import express from "express";
import rateLimit from "express-rate-limit";
import helmet from "helmet";
import { env } from "./config/env.js";
import { errorHandler, notFoundHandler } from "./middleware/errorHandler.js";
import { advisorRouter } from "./routes/advisorRoutes.js";
import { communityRouter } from "./routes/communityRoutes.js";
import { environmentRouter } from "./routes/environmentRoutes.js";
import { healthRouter } from "./routes/healthRoutes.js";
import { impactRouter } from "./routes/impactRoutes.js";
import { indoorRouter } from "./routes/indoorRoutes.js";
import { profileRouter } from "./routes/profileRoutes.js";
import { routineRouter } from "./routes/routineRoutes.js";
import { sustainabilityRouter } from "./routes/sustainabilityRoutes.js";

/**
 * Creates and configures the Express application without binding a network port.
 */
export function createApp() {
  const app = express();

  app.use(helmet());
  app.use(
    cors({
      origin: env.CLIENT_ORIGIN,
      methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
    })
  );
  app.use(
    "/api",
    rateLimit({
      windowMs: 60 * 1000,
      max: 300,
      skip: (req) => req.path === "/health",
      standardHeaders: true,
      legacyHeaders: false,
    })
  );
  app.use(express.json({ limit: "1mb" }));

  app.use("/api/health", healthRouter);
  app.use("/api/environment", environmentRouter);
  app.use("/api/profiles", profileRouter);
  app.use("/api/advisor", advisorRouter);
  app.use("/api/routine", routineRouter);
  app.use("/api/indoor", indoorRouter);
  app.use("/api/impact", impactRouter);
  app.use("/api/sustainability", sustainabilityRouter);
  app.use("/api/community", communityRouter);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
