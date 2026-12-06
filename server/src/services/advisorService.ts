import { GoogleGenAI, Type, type Schema as GenAiSchema } from "@google/genai";
import { env } from "../config/env.js";
import { AppError } from "../middleware/errorHandler.js";
import { AdvisorSessionModel } from "../models/AdvisorSession.js";
import {
  advisorResponseSchema,
  type AdvisorEngineMode,
  type AdvisorRecommendInput,
  type AdvisorResponseDTO,
  type RecommendationItemDTO,
} from "../schemas/advisorSchemas.js";
import type { NormalizedEnvironmentalReport } from "../schemas/environmentalSchemas.js";
import { getEnvironmentalReport } from "./environmentalService.js";
import { findOptionalProfileByClientId } from "./profileService.js";

const MEDICAL_DISCLAIMER =
  "Environmental decision-support guidance only—not a medical diagnosis or treatment plan. Consult a healthcare professional if anyone experiences wheezing, chest tightness, or breathing difficulty.";

type ProfileContext = NonNullable<Awaited<ReturnType<typeof findOptionalProfileByClientId>>>;

const GEMINI_RESPONSE_SCHEMA: GenAiSchema = {
  type: Type.OBJECT,
  properties: {
    summary: { type: Type.STRING },
    riskLevel: { type: Type.STRING, enum: ["Low", "Moderate", "High", "Severe"] },
    recommendations: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          category: {
            type: Type.STRING,
            enum: ["routine", "indoor", "commute", "health_precaution", "sustainability"],
          },
          title: { type: Type.STRING },
          whatToDo: { type: Type.STRING },
          whyItMatters: { type: Type.STRING },
          whenToDoIt: { type: Type.STRING },
          expectedBenefit: { type: Type.STRING },
          assumptionsAndLimitations: { type: Type.STRING },
          priority: { type: Type.STRING, enum: ["High", "Medium", "Low"] },
          evidenceGrade: {
            type: Type.STRING,
            enum: ["Strong Evidence", "Conditional", "Limited Effectiveness"],
          },
          sources: { type: Type.ARRAY, items: { type: Type.STRING } },
        },
        required: [
          "id",
          "category",
          "title",
          "whatToDo",
          "whyItMatters",
          "whenToDoIt",
          "expectedBenefit",
          "assumptionsAndLimitations",
          "priority",
          "evidenceGrade",
          "sources",
        ],
      },
    },
    uncertaintyNotes: { type: Type.ARRAY, items: { type: Type.STRING } },
    followUpSuggestions: { type: Type.ARRAY, items: { type: Type.STRING } },
    disclaimer: { type: Type.STRING },
  },
  required: [
    "summary",
    "riskLevel",
    "recommendations",
    "uncertaintyNotes",
    "followUpSuggestions",
    "disclaimer",
  ],
};

function findLowestPmWindow(report: NormalizedEnvironmentalReport): string {
  const valid = report.hourlyTrend.filter((p) => typeof p.pm25 === "number");
  if (valid.length === 0) return "Midday afternoon window (typically 13:00–16:00)";
  const best = valid.reduce((min, cur) =>
    (cur.pm25 ?? Infinity) < (min.pm25 ?? Infinity) ? cur : min
  );
  return `${best.time.slice(11, 16)} (projected PM2.5 ~${best.pm25?.toFixed(1)} µg/m³)`;
}

function mapSeverityToRisk(aqi: number | null): AdvisorResponseDTO["riskLevel"] {
  if (aqi === null) return "Moderate";
  if (aqi <= 50) return "Low";
  if (aqi <= 150) return "Moderate";
  if (aqi <= 200) return "High";
  return "Severe";
}

function buildDeterministicGroundedResponse(params: {
  profile: ProfileContext | null;
  report: NormalizedEnvironmentalReport;
  question?: string;
  extraUncertainty?: string;
}): AdvisorResponseDTO {
  const { profile, report, question, extraUncertainty } = params;
  const aqi = report.current.aqi;
  const pm25 = report.current.pm25;
  const riskLevel = mapSeverityToRisk(aqi);
  const bestWindow = findLowestPmWindow(report);
  const isHighOrSevere = riskLevel === "High" || riskLevel === "Severe";
  const qLower = (question ?? "").toLowerCase();

  const hasVulnerable =
    Boolean(profile?.household.hasChildrenUnder12) ||
    Boolean(profile?.household.hasElderlyOver60) ||
    Boolean(profile?.household.hasRespiratorySensitivity);

  const recs: RecommendationItemDTO[] = [];

  // 1. Commute / Outdoor Activity tailored to occupation + commute + outdoor preference
  if (profile && profile.commute.mode !== "none" && profile.commute.oneWayKm > 0) {
    const exposedCommute =
      profile.commute.mode === "motorcycle" || profile.commute.mode === "cycle_walk";
    recs.push({
      id: "commute-adjust",
      category: "commute",
      title: exposedCommute
        ? `Protect Your ${profile.commute.oneWayKm} km ${profile.commute.mode.replace("_", " ")} Commute`
        : `Low-Emission & Lower-Exposure Transit Plan (${profile.commute.oneWayKm} km)`,
      whatToDo: isHighOrSevere
        ? exposedCommute
          ? "Switch to enclosed metro/bus or shared carpool if accessible; if riding outdoors is unavoidable, wear a tightly sealed N95/FFP2 respirator."
          : "Prefer metro/bus or carpool over solo vehicle trips and keep vehicle recirculation on during peak traffic."
        : "Use public transit, carpool, or active travel during lower-PM2.5 hours.",
      whyItMatters: `Current ${report.location.name} AQI is ${aqi ?? "unavailable"} (PM2.5: ${pm25 !== null ? pm25.toFixed(1) : "N/A"} µg/m³) with ${report.weather.stagnationRisk.toLowerCase()} winter stagnation risk; open-road commuting multiplies inhaled roadside particulate dose.`,
      whenToDoIt: "During today's morning and evening commute peaks.",
      expectedBenefit:
        "Cuts tailpipe emissions per trip while reducing personal inhaled PM2.5 exposure.",
      assumptionsAndLimitations: profile.constraints.includes("no_metro_access")
        ? "Assumes bus or carpool availability since your profile notes limited metro access."
        : "Assumes enclosed transit or carpool options operate along your corridor.",
      priority: isHighOrSevere && exposedCommute ? "High" : "Medium",
      evidenceGrade: "Strong Evidence",
      sources: ["US EPA Particle Pollution & Commuting Guidance", "WHO 2021 Air Quality Guidelines"],
    });
  } else {
    recs.push({
      id: "outdoor-window",
      category: "routine",
      title: hasVulnerable
        ? "Reschedule Outdoor Walks for Vulnerable Household Members"
        : "Time Outdoor Errands Around Dispersion Windows",
      whatToDo: isHighOrSevere
        ? `Avoid early-morning outdoor walks; keep outdoor errands brief and shift them toward ${bestWindow}.`
        : `Plan outdoor walks near ${bestWindow} when vertical mixing is strongest.`,
      whyItMatters: `${report.weather.stagnationNote} In ${report.location.name}, PM2.5 is currently ${pm25 !== null ? pm25.toFixed(1) : "N/A"} µg/m³${hasVulnerable ? ", posing elevated risk to children/seniors/sensitive airways" : ""}.`,
      whenToDoIt: isHighOrSevere ? `Postpone until ${bestWindow} (or move indoors)` : `Target ${bestWindow}`,
      expectedBenefit: "Avoids peak cold-air inversion trapping when surface PM2.5 spikes.",
      assumptionsAndLimitations:
        "Hourly dispersion projections come from Open-Meteo model forecasts and can shift with sudden local traffic or burning plumes.",
      priority: isHighOrSevere ? "High" : "Medium",
      evidenceGrade: "Strong Evidence",
      sources: ["WHO 2021 Global Air Quality Guidelines", "US EPA AQI Activity Guide"],
    });
  }

  // 2. Exercise / Outdoor Habit tailored to lifestyle
  if (
    profile?.lifestyle.outdoorExerciseFrequency === "daily" ||
    qLower.includes("exercise") ||
    qLower.includes("walk") ||
    qLower.includes("run")
  ) {
    recs.push({
      id: "exercise-swap",
      category: "health_precaution",
      title: isHighOrSevere
        ? "Move High-Exertion Exercise Indoors Today"
        : "Monitor Breathing Rate During Outdoor Exercise",
      whatToDo: isHighOrSevere
        ? "Replace outdoor running or brisk morning walks with indoor stretching, bodyweight circuits, or stationary exercise."
        : "Keep outdoor sessions moderate and avoid arterial roads during rush hour.",
      whyItMatters:
        "Vigorous exercise increases minute ventilation 5–10×, pulling fine PM2.5 deeper into lung tissue.",
      whenToDoIt: `Especially during your usual ${profile?.lifestyle.preferredOutdoorTime.replace("_", " ") ?? "morning/evening"} routine.`,
      expectedBenefit: "Substantially reduces total inhaled particulate dose during polluted episodes.",
      assumptionsAndLimitations:
        "Indoor exercise assumes indoor air is cleaner than outdoors (doors sealed / filtration active).",
      priority: isHighOrSevere ? "High" : "Low",
      evidenceGrade: "Strong Evidence",
      sources: ["US EPA Guide for Particle Pollution & Exercise"],
    });
  }

  // 3. Indoor Air Quality tailored to equipment (HEPA vs No HEPA + Cooking)
  recs.push({
    id: "indoor-protection",
    category: "indoor",
    title: profile?.equipment.hasHepaPurifier
      ? `Run HEPA Filtration (${profile.equipment.purifierCount} Unit${profile.equipment.purifierCount > 1 ? "s" : ""}) & Control Cooking Peaks`
      : "Seal Infiltration & Vent Cooking Smoke Without Relying on Plants",
    whatToDo: profile?.equipment.hasHepaPurifier
      ? `Keep bedroom/living doors and windows closed while running HEPA purifier on continuous medium/high, and run kitchen exhaust during ${profile.lifestyle.cookingFuel.replace("_", " ")} cooking.`
      : `Keep exterior doors/windows shut during smog peaks, use damp-cloth dust wiping, run your kitchen exhaust fan while cooking, and consider a CADR-matched HEPA unit (ordinary houseplants cannot replace filtration).`,
    whyItMatters:
      "Cooking smoke and outdoor smog infiltration drive indoor PM2.5 exposure; mechanical HEPA capture and source venting are proven controls.",
    whenToDoIt: "Continuously during high AQI and every cooking session.",
    expectedBenefit:
      "Properly sized HEPA purifiers with closed windows typically cut indoor PM2.5 by 40–60%.",
    assumptionsAndLimitations:
      "Assumes purifier CADR matches room volume and doors/windows stay closed while running.",
    priority: isHighOrSevere ? "High" : "Medium",
    evidenceGrade: "Strong Evidence",
    sources: ["US EPA Indoor Air Filtration Guide", "ASHRAE Residential Guidance"],
  });

  // 4. Ventilation / Question-specific block
  recs.push({
    id: "ventilation-timing",
    category: "indoor",
    title: "Smart Window Ventilation Timing",
    whatToDo: isHighOrSevere
      ? `Keep windows closed during morning/night inversion peaks; limit brief cross-ventilation to ${bestWindow} only if indoor air feels stuffy.`
      : `Open opposing windows briefly around ${bestWindow} for fresh-air exchange.`,
    whyItMatters:
      "Ventilating when outdoor PM2.5 exceeds indoor levels pulls smog inside rapidly.",
    whenToDoIt: bestWindow,
    expectedBenefit: "Balances indoor CO₂ dilution against outdoor PM2.5 infiltration.",
    assumptionsAndLimitations:
      profile?.equipment.hasIndoorPmMonitor
        ? "Verify with your indoor PM2.5 monitor before opening windows."
        : "Without an indoor PM2.5 monitor, rely on outdoor hourly troughs.",
    priority: "Medium",
    evidenceGrade: "Conditional",
    sources: ["ASHRAE Ventilation & Indoor Air Quality Guidance"],
  });

  const uncertaintyNotes = [
    `Live environmental figures are sourced from ${report.provenance.provider} (observation: ${report.provenance.observationTime ?? "N/A"}).`,
    "Neighborhood micro-environments (roadside traffic or local burning) may exceed regional model averages.",
  ];
  if (!profile) {
    uncertaintyNotes.push(
      "No saved household profile was found; complete Profile Setup for equipment- and commute-specific tuning."
    );
  }
  if (extraUncertainty) {
    uncertaintyNotes.push(extraUncertainty);
  }

  const questionContext = question
    ? `Addressing "${question}": `
    : "";

  return {
    summary: `${questionContext}In ${report.location.name}, current US EPA AQI is ${aqi ?? "unavailable"} (${report.current.severity}) with PM2.5 at ${pm25 !== null ? pm25.toFixed(1) : "N/A"} µg/m³ and ${report.weather.stagnationRisk.toLowerCase()} stagnation risk. ${
      profile
        ? `Recommendations are tailored for ${profile.displayName || profile.occupationType.replace("_", " ")} (${profile.household.totalMembers} household member${profile.household.totalMembers > 1 ? "s" : ""}).`
        : "Save a household profile to tailor commute and equipment advice further."
    }`,
    riskLevel,
    recommendations: recs.slice(0, 5),
    uncertaintyNotes,
    followUpSuggestions: [
      "When is the safest 30-minute window to air out our rooms today?",
      hasVulnerable
        ? "What extra precautions should we take for children or seniors today?"
        : "How much personal exposure can I cut by changing my commute?",
      "Which indoor actions have strong evidence vs. myths?",
    ],
    disclaimer: MEDICAL_DISCLAIMER,
  };
}

async function callGeminiStructured(params: {
  profile: ProfileContext | null;
  report: NormalizedEnvironmentalReport;
  question?: string;
  history: Array<{ role: "user" | "assistant"; content: string }>;
}): Promise<AdvisorResponseDTO> {
  const ai = new GoogleGenAI({ apiKey: env.GEMINI_API_KEY });

  const systemInstruction = [
    "You are BreatheWise AI, a scientifically rigorous environmental decision-support advisor.",
    "STRICT GROUNDING RULES:",
    "1. Use ONLY pollutant numbers, timestamps, and weather measurements present in `environmentalContext`. Never invent or modify AQI/PM2.5/PM10 numbers. If a field is null, state it is unavailable.",
    "2. Tailor recommendations meaningfully to `userProfile` (commute mode, distance, occupation, children/elderly/respiratory sensitivity, HEPA purifier, kitchen exhaust, cooking fuel, constraints).",
    "3. Grade every recommendation honestly ('Strong Evidence', 'Conditional', or 'Limited Effectiveness') and NEVER claim houseplants replace mechanical filtration or that an individual's action lowers city-wide AQI alone.",
    "4. Do NOT diagnose medical conditions or replace doctors; include uncertaintyNotes when local micro-plumes or missing profile fields limit certainty.",
  ].join("\n");

  const promptPayload = {
    userQuestion:
      params.question ||
      "Generate a prioritized daily environmental protection and low-emission action plan for today's conditions.",
    conversationHistory: params.history.slice(-6),
    environmentalContext: {
      location: params.report.location,
      current: params.report.current,
      weather: params.report.weather,
      lowestPm25Window: findLowestPmWindow(params.report),
      provenance: params.report.provenance,
    },
    userProfile: params.profile ?? { note: "Guest user without saved household profile" },
  };

  const response = await ai.models.generateContent({
    model: env.GEMINI_MODEL,
    contents: JSON.stringify(promptPayload),
    config: {
      systemInstruction,
      responseMimeType: "application/json",
      responseSchema: GEMINI_RESPONSE_SCHEMA,
      temperature: 0.3,
    },
  });

  if (!response.text) {
    throw new Error("Empty response from Gemini.");
  }

  const rawJson: unknown = JSON.parse(response.text);
  return advisorResponseSchema.parse(rawJson);
}

/**
 * Generates a grounded, structured recommendation plan or follow-up answer and persists the turn.
 */
export async function generateAdvisorRecommendation(input: AdvisorRecommendInput) {
  const profile = await findOptionalProfileByClientId(input.clientId);

  const lat = input.locationOverride?.latitude ?? profile?.location.latitude;
  const lon = input.locationOverride?.longitude ?? profile?.location.longitude;
  const locName = input.locationOverride?.name ?? profile?.location.name;
  const country = input.locationOverride?.country ?? profile?.location.country;

  if (typeof lat !== "number" || typeof lon !== "number") {
    throw new AppError(
      "Please select a city in Air Quality Details or Profile Setup so the advisor can ground recommendations in live air quality.",
      400,
      "LOCATION_REQUIRED"
    );
  }

  const report = await getEnvironmentalReport({ lat, lon, name: locName, country });

  let session = input.sessionId
    ? await AdvisorSessionModel.findOne({ _id: input.sessionId, clientId: input.clientId })
    : null;

  const history = session
    ? session.messages.map((m) => ({ role: m.role, content: m.content }))
    : [];

  let structured: AdvisorResponseDTO;
  let engineMode: AdvisorEngineMode = "deterministic-fallback";

  if (env.GEMINI_API_KEY.length > 0) {
    try {
      structured = await callGeminiStructured({
        profile,
        report,
        question: input.question,
        history,
      });
      engineMode = "gemini-live";
    } catch {
      structured = buildDeterministicGroundedResponse({
        profile,
        report,
        question: input.question,
        extraUncertainty:
          "Live Gemini API call was unavailable or failed validation; generated via deterministic grounded fallback.",
      });
    }
  } else {
    structured = buildDeterministicGroundedResponse({
      profile,
      report,
      question: input.question,
      extraUncertainty:
        "GEMINI_API_KEY is not configured on the server; generated via deterministic profile-and-telemetry engine.",
    });
  }

  const userTurnText =
    input.question || "Generate my personalized air-quality protection & routine plan.";

  if (!session) {
    session = new AdvisorSessionModel({
      clientId: input.clientId,
      locationName: report.location.name,
      snapshotSummary: {
        aqi: report.current.aqi,
        pm25: report.current.pm25,
        pm10: report.current.pm10,
        severity: report.current.severity,
        observationTime: report.provenance.observationTime,
        fetchedAt: report.provenance.fetchedAt,
        provider: report.provenance.provider,
      },
      messages: [],
    });
  }

  session.messages.push(
    { role: "user", content: userTurnText, createdAt: new Date() },
    {
      role: "assistant",
      content: structured.summary,
      engineMode,
      structuredResponse: structured,
      createdAt: new Date(),
    }
  );
  await session.save();

  return {
    sessionId: String(session._id),
    engineMode,
    telemetryContext: {
      location: report.location,
      current: report.current,
      weather: report.weather,
      provenance: report.provenance,
    },
    response: structured,
    messages: session.messages,
  };
}

export async function getAdvisorSessions(clientId: string) {
  return AdvisorSessionModel.find({ clientId }).sort({ updatedAt: -1 }).limit(10).lean();
}

export async function clearAdvisorSessions(clientId: string) {
  const res = await AdvisorSessionModel.deleteMany({ clientId });
  return { deletedCount: res.deletedCount };
}
