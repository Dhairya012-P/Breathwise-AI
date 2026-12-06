import { AppError } from "../middleware/errorHandler.js";
import { ActionLogModel } from "../models/ActionLog.js";
import {
  ChallengeParticipationModel,
  CommunityChallengeModel,
  type CommunityChallengeDoc,
} from "../models/CommunityChallenge.js";

const DEFAULT_CHALLENGES: CommunityChallengeDoc[] = [
  {
    slug: "winter-metro-carpool-week",
    title: "Winter Metro & Carpool Commute Pledge",
    scope: "Urban Mobility",
    goal: "Replace solo car or two-wheeler trips with shared carpools, buses, or metro rail.",
    collectiveImpact:
      "Cuts corridor tailpipe PM2.5 and NOₓ emissions while keeping riders inside enclosed transit.",
    targetUnit: "low-emission trips",
    targetGoalUnits: 500,
    evidenceNote: "DEFRA / US EPA per-passenger transit emission factors.",
  },
  {
    slug: "zero-open-burning-drive",
    title: "Zero Open Leaf & Waste Burning Drive",
    scope: "Neighborhood Air",
    goal: "Compost dry leaves and prevent open garbage or biomass burning during calm evenings.",
    collectiveImpact:
      "Prevents acute localized PM2.5 smoke plumes that rapidly infiltrate nearby family homes.",
    targetUnit: "kg waste diverted",
    targetGoalUnits: 1000,
    evidenceNote: "US EPA AP-42 open biomass burning particulate factors (~8 g PM2.5/kg).",
  },
  {
    slug: "clean-cooking-exhaust-habit",
    title: "Clean Indoor Cooking & Exhaust Habit",
    scope: "Family Indoor AQ",
    goal: "Use vented kitchen exhaust or cross-flow lid habits during high-heat cooking sessions.",
    collectiveImpact:
      "Protects children and older adults from recurring indoor PM2.5 and NO₂ spikes.",
    targetUnit: "vented meals",
    targetGoalUnits: 800,
    evidenceNote: "WHO Indoor Air Quality Guidelines on combustion & cooking smoke.",
  },
  {
    slug: "school-clean-air-circle",
    title: "School Run Idle-Free & Mask Preparedness Circle",
    scope: "School Communities",
    goal: "Eliminate engine idling outside school gates and keep fitted N95 masks ready on severe smog days.",
    collectiveImpact:
      "Lowers concentrated tailpipe exhaust right where children wait and board.",
    targetUnit: "idle-free dropoffs",
    targetGoalUnits: 400,
    evidenceNote: "US EPA Clean School & Idle-Free Zone guidance.",
  },
];

const EDUCATIONAL_TOPICS = [
  {
    id: "winter-inversion",
    title: "Why Winter Smog Peaks Even Without Extra Traffic",
    body: "Cold ground surfaces cool the air layer near the street while warmer air sits above, creating a thermal inversion lid. Vehicle exhaust, heating, and biomass smoke stay trapped at breathing height until afternoon sun or wind breaks the inversion.",
    source: "NOAA / US EPA Atmospheric Dispersion Primer",
  },
  {
    id: "collective-scale",
    title: "Why Collective Participation Drives Regional Change",
    body: "Personal protection (HEPA filtration, N95 masks, indoor exercise swaps) lowers your household's inhaled PM2.5 immediately, while city-wide AQI improves only when neighborhoods collectively reduce vehicle miles and open burning.",
    source: "WHO 2021 Global Air Quality Guidelines",
  },
  {
    id: "pm25-vs-pm10",
    title: "PM2.5 vs. PM10: Why Particle Size Matters",
    body: "PM10 includes coarser road and construction dust trapped mostly in upper airways, whereas PM2.5 (<2.5 µm) penetrates deep into alveoli and enters the bloodstream—making combustion control and HEPA filtration critical.",
    source: "US EPA Particulate Matter Basics",
  },
];

let seeded = false;

async function ensureSeededChallenges() {
  if (seeded) return;
  for (const ch of DEFAULT_CHALLENGES) {
    await CommunityChallengeModel.updateOne(
      { slug: ch.slug },
      { $setOnInsert: ch },
      { upsert: true }
    );
  }
  seeded = true;
}

/**
 * Returns privacy-safe aggregate community metrics (zero PII, zero clientIds exposed).
 */
export async function getCommunityOverview(clientId?: string) {
  await ensureSeededChallenges();

  const [challenges, aggParticipations, userParticipations, aggActionStats] = await Promise.all([
    CommunityChallengeModel.find().lean(),
    ChallengeParticipationModel.aggregate<{
      _id: string;
      participantCount: number;
      totalUnits: number;
    }>([
      {
        $group: {
          _id: "$challengeSlug",
          participantCount: { $sum: 1 },
          totalUnits: { $sum: "$contributedUnits" },
        },
      },
    ]),
    clientId
      ? ChallengeParticipationModel.find({ clientId }).lean()
      : Promise.resolve([]),
    ActionLogModel.aggregate<{
      _id: null;
      totalActions: number;
      totalCo2eKg: number;
      totalPm25Grams: number;
    }>([
      {
        $group: {
          _id: null,
          totalActions: { $sum: 1 },
          totalCo2eKg: { $sum: "$calculatedImpact.emissionsAvoided.co2eKg" },
          totalPm25Grams: { $sum: "$calculatedImpact.emissionsAvoided.pm25Grams" },
        },
      },
    ]),
  ]);

  const aggMap = new Map(aggParticipations.map((a) => [a._id, a]));
  const userMap = new Map(userParticipations.map((u) => [u.challengeSlug, u]));

  const formattedChallenges = challenges.map((ch) => {
    const stats = aggMap.get(ch.slug);
    const mine = userMap.get(ch.slug);
    return {
      slug: ch.slug,
      title: ch.title,
      scope: ch.scope,
      goal: ch.goal,
      collectiveImpact: ch.collectiveImpact,
      targetUnit: ch.targetUnit,
      targetGoalUnits: ch.targetGoalUnits,
      evidenceNote: ch.evidenceNote,
      participantCount: stats?.participantCount ?? 0,
      totalContributedUnits: Math.round((stats?.totalUnits ?? 0) * 10) / 10,
      joinedByMe: Boolean(mine),
      myContributedUnits: mine?.contributedUnits ?? 0,
    };
  });

  const actionSummary = aggActionStats[0] ?? {
    totalActions: 0,
    totalCo2eKg: 0,
    totalPm25Grams: 0,
  };

  const uniqueParticipants = await ChallengeParticipationModel.distinct("clientId");

  return {
    aggregateSummary: {
      activeParticipants: uniqueParticipants.length,
      totalChallengeUnits: formattedChallenges.reduce(
        (acc, c) => acc + c.totalContributedUnits,
        0
      ),
      communityLoggedActions: actionSummary.totalActions,
      communityCo2eAvoidedKg: Math.round(actionSummary.totalCo2eKg * 100) / 100,
      communityPm25AvoidedGrams: Math.round(actionSummary.totalPm25Grams * 100) / 100,
      privacyGuarantee:
        "All figures are strictly anonymous aggregates—no individual identities, profiles, or addresses are ever exposed.",
    },
    challenges: formattedChallenges,
    educationalTopics: EDUCATIONAL_TOPICS,
  };
}

export async function toggleChallengeParticipation(slug: string, clientId: string) {
  await ensureSeededChallenges();
  const challenge = await CommunityChallengeModel.findOne({ slug }).lean();
  if (!challenge) {
    throw new AppError("Community challenge not found.", 404, "CHALLENGE_NOT_FOUND");
  }

  const existing = await ChallengeParticipationModel.findOne({
    challengeSlug: slug,
    clientId,
  });

  if (existing) {
    await ChallengeParticipationModel.deleteOne({ _id: existing._id });
    return { joined: false, slug };
  }

  await ChallengeParticipationModel.create({
    challengeSlug: slug,
    clientId,
    contributedUnits: 0,
    joinedAt: new Date(),
  });
  return { joined: true, slug };
}

export async function contributeToChallenge(slug: string, clientId: string, units: number) {
  await ensureSeededChallenges();
  const challenge = await CommunityChallengeModel.findOne({ slug }).lean();
  if (!challenge) {
    throw new AppError("Community challenge not found.", 404, "CHALLENGE_NOT_FOUND");
  }

  const updated = await ChallengeParticipationModel.findOneAndUpdate(
    { challengeSlug: slug, clientId },
    {
      $setOnInsert: { challengeSlug: slug, clientId, joinedAt: new Date() },
      $inc: { contributedUnits: units },
    },
    { upsert: true, new: true }
  ).lean();

  return {
    slug,
    myContributedUnits: updated?.contributedUnits ?? units,
  };
}
