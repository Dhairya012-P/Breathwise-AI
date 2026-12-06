import { AppError } from "../middleware/errorHandler.js";
import { ActionLogModel } from "../models/ActionLog.js";
import { AdvisorSessionModel } from "../models/AdvisorSession.js";
import { ChallengeParticipationModel } from "../models/CommunityChallenge.js";
import { UserProfileModel, type UserProfileDoc } from "../models/UserProfile.js";
import {
  SERVER_PERSONA_PRESETS,
  type UserProfileInput,
} from "../schemas/profileSchemas.js";

/**
 * Rounds coordinates to ~1.1 km city/neighborhood precision for user privacy.
 */
function minimizeLocationPrivacy(loc: UserProfileInput["location"]): UserProfileInput["location"] {
  return {
    ...loc,
    latitude:
      typeof loc.latitude === "number" ? Math.round(loc.latitude * 100) / 100 : undefined,
    longitude:
      typeof loc.longitude === "number" ? Math.round(loc.longitude * 100) / 100 : undefined,
  };
}

function sanitizeProfile(doc: UserProfileDoc) {
  return {
    clientId: doc.clientId,
    displayName: doc.displayName,
    personaPreset: doc.personaPreset,
    location: doc.location,
    occupationType: doc.occupationType,
    commute: doc.commute,
    household: doc.household,
    lifestyle: doc.lifestyle,
    equipment: doc.equipment,
    constraints: doc.constraints,
    onboardingCompleted: doc.onboardingCompleted,
    updatedAt: doc.updatedAt,
  };
}

export async function findOptionalProfileByClientId(clientId: string) {
  const doc = await UserProfileModel.findOne({ clientId }).lean();
  return doc ? sanitizeProfile(doc) : null;
}

export async function getProfileByClientId(clientId: string) {
  const doc = await UserProfileModel.findOne({ clientId }).lean();
  if (!doc) {
    throw new AppError("User profile not found.", 404, "PROFILE_NOT_FOUND");
  }
  return sanitizeProfile(doc);
}

export async function upsertProfileByClientId(clientId: string, input: UserProfileInput) {
  const sanitizedInput: UserProfileInput = {
    ...input,
    location: minimizeLocationPrivacy(input.location),
  };

  const doc = await UserProfileModel.findOneAndUpdate(
    { clientId },
    { $set: { clientId, ...sanitizedInput } },
    { upsert: true, new: true, runValidators: true }
  ).lean();

  if (!doc) {
    throw new AppError("Failed to save user profile.", 500, "PROFILE_SAVE_FAILED");
  }
  return sanitizeProfile(doc);
}

export async function applyPersonaPreset(
  clientId: string,
  preset: "student" | "senior" | "family"
) {
  return upsertProfileByClientId(clientId, SERVER_PERSONA_PRESETS[preset]);
}

export async function exportProfileData(clientId: string) {
  const profile = await getProfileByClientId(clientId);
  return {
    exportedAt: new Date().toISOString(),
    privacyNote: "Coordinates are stored at ~1.1 km neighborhood precision; no street address or PII is stored.",
    profile,
  };
}

export async function deleteProfileData(clientId: string) {
  const deleted = await UserProfileModel.findOneAndDelete({ clientId }).lean();
  await AdvisorSessionModel.deleteMany({ clientId });
  await ActionLogModel.deleteMany({ clientId });
  await ChallengeParticipationModel.deleteMany({ clientId });
  if (!deleted) {
    throw new AppError("User profile not found.", 404, "PROFILE_NOT_FOUND");
  }
  return { deleted: true, clientId };
}
