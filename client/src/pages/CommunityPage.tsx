import { BookOpen, Check, Shield, Users } from "lucide-react";
import { useState } from "react";
import { Card } from "../components/ui/Card";
import { PageHeader } from "../components/ui/PageHeader";
import { ScrollReveal } from "../components/ui/ScrollReveal";
import { StatusBadge } from "../components/ui/StatusBadge";

const CHALLENGES = [
  {
    id: "carpool-week",
    title: "Winter Metro & Carpool Commute Pledge",
    scope: "Neighborhood Transit",
    goal: "Replace 3+ solo vehicle trips per week with public transit or shared rides.",
    collectiveImpact:
      "Reduces peak corridor tailpipe PM2.5 and NOₓ when adopted across neighborhoods.",
  },
  {
    id: "zero-burn",
    title: "Zero Open Leaf & Waste Burning Drive",
    scope: "Local Air Protection",
    goal: "Compost dry leaves and report/prevent open trash burning during calm winter evenings.",
    collectiveImpact:
      "Prevents acute neighborhood smoke plumes that spike PM2.5 inside nearby homes.",
  },
  {
    id: "clean-cooking",
    title: "Clean Indoor Cooking & Exhaust Habit",
    scope: "Family Health",
    goal: "Run kitchen exhaust or cross-ventilation during every high-heat cooking session.",
    collectiveImpact: "Protects children and seniors from recurring indoor PM2.5/NO₂ peaks.",
  },
];

const EDUCATIONAL_TOPICS = [
  {
    title: "Why Winter Smog Peaks Even Without Extra Traffic",
    body: "Cold ground temperatures create a thermal inversion lid that traps vehicle, heating, and biomass smoke within tens of meters of the ground until midday sun or wind breaks the layer.",
  },
  {
    title: "Why Collective Participation Matters More Than One Trip",
    body: "While personal protection lowers your household's inhaled PM2.5 immediately, city-wide AQI shifts only when thousands of trips, heaters, and waste fires are avoided together.",
  },
];

export default function CommunityPage() {
  const [joinedIds, setJoinedIds] = useState<string[]>([]);

  const toggleChallenge = (id: string) => {
    setJoinedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Module 7 — Community Engagement"
        title="Collective Clean-Air Initiatives"
        description="Participate in shared low-emission challenges and winter-smog education—privacy-first and focused on environmental improvement, never social-media noise."
        actions={<StatusBadge label="Aggregate DB Sync in Phase 8" tone="neutral" />}
      />

      {/* Privacy Notice Banner */}
      <Card padding="sm" className="border-brand-200 bg-brand-50/70">
        <div className="flex items-center gap-2.5 text-xs font-medium text-brand-900">
          <Shield className="h-4 w-4 shrink-0 text-brand-700" aria-hidden="true" />
          <span>
            Privacy-conscious aggregation: Community totals count anonymous challenge participation
            only—your profile name, routine, and location details are never published publicly.
          </span>
        </div>
      </Card>

      {/* Challenges Grid */}
      <div className="grid gap-4 md:grid-cols-3">
        {CHALLENGES.map((challenge, idx) => {
          const joined = joinedIds.includes(challenge.id);
          return (
            <ScrollReveal key={challenge.id} delayMs={idx * 75}>
              <Card interactive className="flex h-full flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <StatusBadge label={challenge.scope} tone="neutral" />
                    <Users className="h-4 w-4 text-brand-600" aria-hidden="true" />
                  </div>
                  <h2 className="mt-3 font-display text-base font-bold text-ink">
                    {challenge.title}
                  </h2>
                  <p className="mt-2 text-sm text-ink-muted">{challenge.goal}</p>
                  <p className="mt-2 text-xs text-ink-subtle">{challenge.collectiveImpact}</p>
                </div>

                <button
                  type="button"
                  onClick={() => toggleChallenge(challenge.id)}
                  className={`mt-5 w-full ${joined ? "btn-3d-secondary border-emerald-300 bg-emerald-50 text-emerald-900" : "btn-3d-primary"}`}
                >
                  {joined ? (
                    <>
                      <Check className="h-4 w-4" aria-hidden="true" />
                      Pledged (Preview)
                    </>
                  ) : (
                    "Join Challenge"
                  )}
                </button>
              </Card>
            </ScrollReveal>
          );
        })}
      </div>

      {/* Winter Smog Education */}
      <div className="grid gap-4 md:grid-cols-2">
        {EDUCATIONAL_TOPICS.map((topic, idx) => (
          <ScrollReveal key={topic.title} delayMs={idx * 80}>
            <Card className="h-full">
              <div className="flex items-center gap-2 text-brand-700">
                <BookOpen className="h-4 w-4" aria-hidden="true" />
                <span className="text-xs font-bold uppercase tracking-wider">
                  Environmental Literacy
                </span>
              </div>
              <h3 className="mt-2 font-display text-base font-bold text-ink">{topic.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">{topic.body}</p>
            </Card>
          </ScrollReveal>
        ))}
      </div>
    </div>
  );
}
