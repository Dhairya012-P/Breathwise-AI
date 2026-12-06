import mongoose, { Schema } from "mongoose";

export interface CommunityChallengeDoc {
  slug: string;
  title: string;
  scope: string;
  goal: string;
  collectiveImpact: string;
  targetUnit: string;
  targetGoalUnits: number;
  evidenceNote: string;
}

export interface ChallengeParticipationDoc {
  challengeSlug: string;
  clientId: string;
  contributedUnits: number;
  joinedAt: Date;
}

const communityChallengeSchema = new Schema<CommunityChallengeDoc>(
  {
    slug: { type: String, required: true, unique: true, index: true },
    title: { type: String, required: true },
    scope: { type: String, required: true },
    goal: { type: String, required: true },
    collectiveImpact: { type: String, required: true },
    targetUnit: { type: String, required: true },
    targetGoalUnits: { type: Number, required: true },
    evidenceNote: { type: String, required: true },
  },
  { collection: "community_challenges", versionKey: false }
);

const challengeParticipationSchema = new Schema<ChallengeParticipationDoc>(
  {
    challengeSlug: { type: String, required: true, index: true },
    clientId: { type: String, required: true, index: true },
    contributedUnits: { type: Number, default: 0, min: 0 },
    joinedAt: { type: Date, default: () => new Date() },
  },
  { collection: "challenge_participations", versionKey: false }
);

challengeParticipationSchema.index({ challengeSlug: 1, clientId: 1 }, { unique: true });

export const CommunityChallengeModel = mongoose.model<CommunityChallengeDoc>(
  "CommunityChallenge",
  communityChallengeSchema
);

export const ChallengeParticipationModel = mongoose.model<ChallengeParticipationDoc>(
  "ChallengeParticipation",
  challengeParticipationSchema
);
