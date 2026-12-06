import { Router } from "express";
import {
  applyPresetBodySchema,
  clientIdParamSchema,
  upsertProfileSchema,
} from "../schemas/profileSchemas.js";
import {
  applyPersonaPreset,
  deleteProfileData,
  exportProfileData,
  findOptionalProfileByClientId,
  upsertProfileByClientId,
} from "../services/profileService.js";

export const profileRouter = Router();

profileRouter.get("/:clientId", async (req, res, next) => {
  try {
    const { clientId } = clientIdParamSchema.parse(req.params);
    const profile = await findOptionalProfileByClientId(clientId);
    res.json({ profile });
  } catch (err) {
    next(err);
  }
});

profileRouter.put("/:clientId", async (req, res, next) => {
  try {
    const { clientId } = clientIdParamSchema.parse(req.params);
    const body = upsertProfileSchema.parse(req.body);
    const profile = await upsertProfileByClientId(clientId, body);
    res.json({ profile });
  } catch (err) {
    next(err);
  }
});

profileRouter.post("/:clientId/preset", async (req, res, next) => {
  try {
    const { clientId } = clientIdParamSchema.parse(req.params);
    const { preset } = applyPresetBodySchema.parse(req.body);
    const profile = await applyPersonaPreset(clientId, preset);
    res.json({ profile });
  } catch (err) {
    next(err);
  }
});

profileRouter.get("/:clientId/export", async (req, res, next) => {
  try {
    const { clientId } = clientIdParamSchema.parse(req.params);
    const exported = await exportProfileData(clientId);
    res.json(exported);
  } catch (err) {
    next(err);
  }
});

profileRouter.delete("/:clientId", async (req, res, next) => {
  try {
    const { clientId } = clientIdParamSchema.parse(req.params);
    const result = await deleteProfileData(clientId);
    res.json(result);
  } catch (err) {
    next(err);
  }
});
