import mongoose, { Schema } from "mongoose";
import type { ActionType } from "../schemas/impactSchemas.js";

export interface CalculatedImpact {
  emissionsAvoided: {
    co2eKg: number;
    pm25Grams: number;
    noxGrams: number;
  };
  indoorAqImprovement: {
    estimatedPctReduction: number | null;
    isMeasured: boolean;
    notes: string;
  };
  personalExposureReduction: {
    avoidedInhaledPm25Ug: number;
    exposureHoursProtected: number;
  };
  assumptionsUsed: string[];
  assumptionsVersion: string;
}

export interface ActionLogDoc {
  clientId: string;
  category: "commute_swap" | "waste_avoidance" | "indoor_protection" | "exposure_protection";
  actionType: ActionType;
  label: string;
  quantity: number;
  unit: "km" | "kg" | "hours";
  notes?: string;
  calculatedImpact: CalculatedImpact;
  createdAt: Date;
  updatedAt: Date;
}

const actionLogSchema = new Schema<ActionLogDoc>(
  {
    clientId: { type: String, required: true, index: true },
    category: {
      type: String,
      enum: ["commute_swap", "waste_avoidance", "indoor_protection", "exposure_protection"],
      required: true,
    },
    actionType: { type: String, required: true },
    label: { type: String, required: true },
    quantity: { type: Number, required: true },
    unit: { type: String, enum: ["km", "kg", "hours"], required: true },
    notes: { type: String },
    calculatedImpact: { type: Schema.Types.Mixed, required: true },
  },
  {
    collection: "action_logs",
    timestamps: true,
    versionKey: false,
  }
);

export const ActionLogModel = mongoose.model<ActionLogDoc>("ActionLog", actionLogSchema);
