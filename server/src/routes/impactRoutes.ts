import { Router } from "express";
import { z } from "zod";
import { createActionLogSchema } from "../schemas/impactSchemas.js";
import { clientIdParamSchema } from "../schemas/profileSchemas.js";
import {
  deleteUserActionLog,
  EMISSION_FACTORS_V1,
  getImpactSummary,
  logUserAction,
} from "../services/impactService.js";

export const impactRouter = Router();

const deleteParamsSchema = z.object({
  logId: z.string().regex(/^[a-fA-F0-9]{24}$/, "Invalid action log ID."),
  clientId: clientIdParamSchema.shape.clientId,
});

impactRouter.get("/factors", (_req, res) => {
  res.json({ factors: EMISSION_FACTORS_V1 });
});

impactRouter.get("/summary/:clientId", async (req, res, next) => {
  try {
    const { clientId } = clientIdParamSchema.parse(req.params);
    const data = await getImpactSummary(clientId);
    res.json(data);
  } catch (err) {
    next(err);
  }
});

impactRouter.post("/logs", async (req, res, next) => {
  try {
    const body = createActionLogSchema.parse(req.body);
    const log = await logUserAction(body);
    res.status(201).json({ log });
  } catch (err) {
    next(err);
  }
});

impactRouter.delete("/logs/:clientId/:logId", async (req, res, next) => {
  try {
    const { clientId, logId } = deleteParamsSchema.parse(req.params);
    const result = await deleteUserActionLog(logId, clientId);
    res.json(result);
  } catch (err) {
    next(err);
  }
});
