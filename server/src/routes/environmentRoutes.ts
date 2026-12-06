import { Router } from "express";
import { currentEnvQuerySchema, searchQuerySchema } from "../schemas/environmentalSchemas.js";
import { getEnvironmentalReport, searchLocations } from "../services/environmentalService.js";

export const environmentRouter = Router();

/**
 * GET /api/environment/search?q=Delhi
 * Searches global localities via Open-Meteo Geocoding.
 */
environmentRouter.get("/search", async (req, res, next) => {
  try {
    const { q } = searchQuerySchema.parse(req.query);
    const results = await searchLocations(q);
    res.json({ results });
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/environment/current?lat=28.61&lon=77.21&name=New%20Delhi
 * Returns validated live AQI, PM2.5, PM10, weather, and 24h trend.
 */
environmentRouter.get("/current", async (req, res, next) => {
  try {
    const query = currentEnvQuerySchema.parse(req.query);
    const report = await getEnvironmentalReport(query);
    res.json(report);
  } catch (err) {
    next(err);
  }
});
