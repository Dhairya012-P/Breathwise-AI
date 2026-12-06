import { Router } from "express";
import rateLimit from "express-rate-limit";
import { advisorRecommendBodySchema } from "../schemas/advisorSchemas.js";
import { clientIdParamSchema } from "../schemas/profileSchemas.js";
import {
  clearAdvisorSessions,
  generateAdvisorRecommendation,
  getAdvisorSessions,
} from "../services/advisorService.js";

export const advisorRouter = Router();

const advisorLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
});

advisorRouter.post("/recommend", advisorLimiter, async (req, res, next) => {
  try {
    const body = advisorRecommendBodySchema.parse(req.body);
    const result = await generateAdvisorRecommendation(body);
    res.json(result);
  } catch (err) {
    next(err);
  }
});

advisorRouter.get("/sessions/:clientId", async (req, res, next) => {
  try {
    const { clientId } = clientIdParamSchema.parse(req.params);
    const sessions = await getAdvisorSessions(clientId);
    res.json({ sessions });
  } catch (err) {
    next(err);
  }
});

advisorRouter.delete("/sessions/:clientId", async (req, res, next) => {
  try {
    const { clientId } = clientIdParamSchema.parse(req.params);
    const result = await clearAdvisorSessions(clientId);
    res.json(result);
  } catch (err) {
    next(err);
  }
});
