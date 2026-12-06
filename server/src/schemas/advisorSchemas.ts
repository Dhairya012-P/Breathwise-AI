import { z } from "zod";
import { clientIdParamSchema } from "./profileSchemas.js";

export const advisorRecommendBodySchema = z.object({
  clientId: clientIdParamSchema.shape.clientId,
  question: z.string().trim().max(500).optional(),
  sessionId: z.string().trim().max(64).optional(),
  locationOverride: z
    .object({
      name: z.string().trim().min(2).max(120),
      country: z.string().trim().max(80).optional().default(""),
      latitude: z.number().min(-90).max(90),
      longitude: z.number().min(-180).max(180),
    })
    .optional(),
});

export const recommendationItemSchema = z.object({
  id: z.string().min(1),
  category: z.enum(["routine", "indoor", "commute", "health_precaution", "sustainability"]),
  title: z.string().min(3),
  whatToDo: z.string().min(5),
  whyItMatters: z.string().min(5),
  whenToDoIt: z.string().min(3),
  expectedBenefit: z.string().min(5),
  assumptionsAndLimitations: z.string().min(5),
  priority: z.enum(["High", "Medium", "Low"]),
  evidenceGrade: z.enum(["Strong Evidence", "Conditional", "Limited Effectiveness"]),
  sources: z.array(z.string().min(2)).min(1),
});

export const advisorResponseSchema = z.object({
  summary: z.string().min(10),
  riskLevel: z.enum(["Low", "Moderate", "High", "Severe"]),
  recommendations: z.array(recommendationItemSchema).min(1).max(6),
  uncertaintyNotes: z.array(z.string()),
  followUpSuggestions: z.array(z.string()).max(4),
  disclaimer: z.string().min(10),
});

export type AdvisorRecommendInput = z.infer<typeof advisorRecommendBodySchema>;
export type RecommendationItemDTO = z.infer<typeof recommendationItemSchema>;
export type AdvisorResponseDTO = z.infer<typeof advisorResponseSchema>;
export type AdvisorEngineMode = "gemini-live" | "deterministic-fallback";
