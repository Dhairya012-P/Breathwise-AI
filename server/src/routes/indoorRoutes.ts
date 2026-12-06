import { Router } from "express";
import { z } from "zod";
import { clientIdParamSchema } from "../schemas/profileSchemas.js";
import { getIndoorGuidanceForClient } from "../services/indoorService.js";

export const indoorRouter = Router();

const indoorBodySchema = z.object({
  clientId: clientIdParamSchema.shape.clientId,
  locationOverride: z
    .object({
      name: z.string().trim().min(2).max(120),
      country: z.string().trim().max(80).optional().default(""),
      latitude: z.number().min(-90).max(90),
      longitude: z.number().min(-180).max(180),
    })
    .optional(),
});

indoorRouter.post("/guidance", async (req, res, next) => {
  try {
    const body = indoorBodySchema.parse(req.body);
    const guidance = await getIndoorGuidanceForClient(body);
    res.json(guidance);
  } catch (err) {
    next(err);
  }
});
