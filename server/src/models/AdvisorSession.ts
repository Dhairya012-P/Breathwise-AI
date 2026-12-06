import mongoose, { Schema } from "mongoose";
import type { AdvisorEngineMode, AdvisorResponseDTO } from "../schemas/advisorSchemas.js";

export interface AdvisorMessageDoc {
  role: "user" | "assistant";
  content: string;
  engineMode?: AdvisorEngineMode;
  structuredResponse?: AdvisorResponseDTO;
  createdAt: Date;
}

export interface AdvisorSessionDoc {
  clientId: string;
  locationName: string;
  snapshotSummary: {
    aqi: number | null;
    pm25: number | null;
    pm10: number | null;
    severity: string;
    observationTime: string | null;
    fetchedAt: string;
    provider: string;
  };
  messages: AdvisorMessageDoc[];
  createdAt: Date;
  updatedAt: Date;
}

const advisorMessageSchema = new Schema<AdvisorMessageDoc>(
  {
    role: { type: String, enum: ["user", "assistant"], required: true },
    content: { type: String, required: true },
    engineMode: { type: String, enum: ["gemini-live", "deterministic-fallback"] },
    structuredResponse: { type: Schema.Types.Mixed },
    createdAt: { type: Date, default: () => new Date() },
  },
  { _id: false }
);

const advisorSessionSchema = new Schema<AdvisorSessionDoc>(
  {
    clientId: { type: String, required: true, index: true },
    locationName: { type: String, required: true },
    snapshotSummary: {
      aqi: { type: Number, default: null },
      pm25: { type: Number, default: null },
      pm10: { type: Number, default: null },
      severity: { type: String, required: true },
      observationTime: { type: String, default: null },
      fetchedAt: { type: String, required: true },
      provider: { type: String, required: true },
    },
    messages: { type: [advisorMessageSchema], default: [] },
  },
  {
    collection: "advisor_sessions",
    timestamps: true,
    versionKey: false,
  }
);

export const AdvisorSessionModel = mongoose.model<AdvisorSessionDoc>(
  "AdvisorSession",
  advisorSessionSchema
);
