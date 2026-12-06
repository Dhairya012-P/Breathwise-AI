import { Router } from "express";
import { z } from "zod";
import { clientIdParamSchema } from "../schemas/profileSchemas.js";
import { generateDynamicRoutineForClient } from "../services/routineService.js";

export const routineRouter = Router();

const routineBodySchema = z.object({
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

routineRouter.post("/generate", async (req, res, next) => {
  try {
    const body = routineBodySchema.parse(req.body);
    const routine = await generateDynamicRoutineForClient(body);
    res.json(routine);
  } catch (err) {
    next(err);
  }
});
