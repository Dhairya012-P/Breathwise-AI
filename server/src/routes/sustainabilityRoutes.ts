import { Router } from "express";
import { sustainabilityBodySchema } from "../schemas/impactSchemas.js";
import { getLocalizedSustainabilityAlternatives } from "../services/sustainabilityService.js";

export const sustainabilityRouter = Router();

sustainabilityRouter.post("/alternatives", async (req, res, next) => {
  try {
    const body = sustainabilityBodySchema.parse(req.body);
    const data = await getLocalizedSustainabilityAlternatives(body);
    res.json(data);
  } catch (err) {
    next(err);
  }
});
