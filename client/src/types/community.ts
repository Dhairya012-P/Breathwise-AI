export interface CommunityChallengeItem {
  slug: string;
  title: string;
  scope: string;
  goal: string;
  collectiveImpact: string;
  targetUnit: string;
  targetGoalUnits: number;
  evidenceNote: string;
  participantCount: number;
  totalContributedUnits: number;
  joinedByMe: boolean;
  myContributedUnits: number;
}

export interface EducationalTopic {
  id: string;
  title: string;
  body: string;
  source: string;
}

export interface CommunityOverviewResponse {
  aggregateSummary: {
    activeParticipants: number;
    totalChallengeUnits: number;
    communityLoggedActions: number;
    communityCo2eAvoidedKg: number;
    communityPm25AvoidedGrams: number;
    privacyGuarantee: string;
  };
  challenges: CommunityChallengeItem[];
  educationalTopics: EducationalTopic[];
}
