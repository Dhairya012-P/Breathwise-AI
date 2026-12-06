import { z } from "zod";
import { clientIdParamSchema } from "./profileSchemas.js";

export const actionTypeSchema = z.enum([
  "car_to_metro",
  "car_to_bus",
  "motorcycle_to_bus",
  "car_to_carpool",
  "car_to_cycle_walk",
  "avoided_open_burning",
  "hepa_session",
  "indoor_workout_or_n95",
  "measured_indoor_sensor",
]);

export const createActionLogSchema = z.object({
  clientId: clientIdParamSchema.shape.clientId,
  actionType: actionTypeSchema,
  quantity: z.number().positive("Quantity must be greater than 0.").max(1000),
  outdoorPm25UgM3: z.number().min(0).max(1500).optional(),
  measuredIndoorPmBefore: z.number().positive().max(1500).optional(),
  measuredIndoorPmAfter: z.number().min(0).max(1500).optional(),
  notes: z.string().trim().max(200).optional(),
});

export const sustainabilityBodySchema = z.object({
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

export type ActionType = z.infer<typeof actionTypeSchema>;
export type CreateActionLogInput = z.infer<typeof createActionLogSchema>;
