import { Router } from "express";
import { z } from "zod";
import { clientIdParamSchema } from "../schemas/profileSchemas.js";
import {
  contributeToChallenge,
  getCommunityOverview,
  toggleChallengeParticipation,
} from "../services/communityService.js";

export const communityRouter = Router();

const slugParamSchema = z.object({
  slug: z.string().trim().min(2).max(80).regex(/^[a-z0-9-]+$/),
});

const toggleBodySchema = z.object({
  clientId: clientIdParamSchema.shape.clientId,
});

const contributeBodySchema = z.object({
  clientId: clientIdParamSchema.shape.clientId,
  units: z.number().positive().max(500).default(1),
});

communityRouter.get("/overview", async (req, res, next) => {
  try {
    const rawCid = typeof req.query.clientId === "string" ? req.query.clientId : undefined;
    const clientId = rawCid
      ? clientIdParamSchema.shape.clientId.parse(rawCid)
      : undefined;
    const overview = await getCommunityOverview(clientId);
    res.json(overview);
  } catch (err) {
    next(err);
  }
});

communityRouter.post("/challenges/:slug/toggle", async (req, res, next) => {
  try {
    const { slug } = slugParamSchema.parse(req.params);
    const { clientId } = toggleBodySchema.parse(req.body);
    const result = await toggleChallengeParticipation(slug, clientId);
    res.json(result);
  } catch (err) {
    next(err);
  }
});

communityRouter.post("/challenges/:slug/contribute", async (req, res, next) => {
  try {
    const { slug } = slugParamSchema.parse(req.params);
    const { clientId, units } = contributeBodySchema.parse(req.body);
    const result = await contributeToChallenge(slug, clientId, units);
    res.json(result);
  } catch (err) {
    next(err);
  }
});
