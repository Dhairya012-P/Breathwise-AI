import mongoose, { Schema } from "mongoose";
import type { UserProfileInput } from "../schemas/profileSchemas.js";

export interface UserProfileDoc extends UserProfileInput {
  clientId: string;
  createdAt: Date;
  updatedAt: Date;
}

const userProfileSchema = new Schema<UserProfileDoc>(
  {
    clientId: { type: String, required: true, unique: true, index: true },
    displayName: { type: String, default: "" },
    personaPreset: {
      type: String,
      enum: ["custom", "student", "senior", "family"],
      default: "custom",
    },
    location: {
      name: { type: String, required: true },
      country: { type: String, default: "" },
      latitude: { type: Number },
      longitude: { type: Number },
      timezone: { type: String },
      permissionPreference: {
        type: String,
        enum: ["manual", "geolocation"],
        default: "manual",
      },
    },
    occupationType: { type: String, required: true },
    commute: {
      mode: { type: String, required: true },
      oneWayKm: { type: Number, required: true },
      daysPerWeek: { type: Number, default: 5 },
    },
    household: {
      totalMembers: { type: Number, required: true },
      hasChildrenUnder12: { type: Boolean, required: true },
      hasElderlyOver60: { type: Boolean, required: true },
      hasRespiratorySensitivity: { type: Boolean, required: true },
    },
    lifestyle: {
      outdoorExerciseFrequency: { type: String, default: "weekly" },
      preferredOutdoorTime: { type: String, required: true },
      cookingFuel: { type: String, required: true },
    },
    equipment: {
      hasHepaPurifier: { type: Boolean, required: true },
      purifierCount: { type: Number, required: true },
      hasKitchenExhaust: { type: Boolean, required: true },
      hasN95Masks: { type: Boolean, required: true },
      hasIndoorPmMonitor: { type: Boolean, required: true },
    },
    constraints: { type: [String], default: [] },
    onboardingCompleted: { type: Boolean, default: true },
  },
  {
    collection: "user_profiles",
    timestamps: true,
    versionKey: false,
  }
);

export const UserProfileModel = mongoose.model<UserProfileDoc>("UserProfile", userProfileSchema);
