import { BookOpen, Check, Plus, Shield, Users } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import {
  ApiClientError,
  contributeCommunityChallenge,
  fetchCommunityOverview,
  toggleCommunityChallenge,
} from "../api/client";
import { Card } from "../components/ui/Card";
import { ErrorBanner } from "../components/ui/ErrorBanner";
import { LoadingSpinner } from "../components/ui/LoadingSpinner";
import { PageHeader } from "../components/ui/PageHeader";
import { ScrollReveal } from "../components/ui/ScrollReveal";
import { StatusBadge } from "../components/ui/StatusBadge";
import { useAppDraft } from "../context/AppDraftContext";
import type { CommunityOverviewResponse } from "../types/community";

export default function CommunityPage() {
  const { clientId } = useAppDraft();
  const [data, setData] = useState<CommunityOverviewResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [busySlug, setBusySlug] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadOverview = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetchCommunityOverview(clientId);
      setData(res);
    } catch (err) {
      setError(
        err instanceof ApiClientError
          ? err.message
          : "Unable to load community initiatives."
      );
    } finally {
      setLoading(false);
    }
  }, [clientId]);

  useEffect(() => {
    void loadOverview();
  }, [loadOverview]);

  const handleToggle = async (slug: string) => {
    setBusySlug(slug);
    try {
      await toggleCommunityChallenge(slug, clientId);
      await loadOverview();
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Could not update participation.");
    } finally {
      setBusySlug(null);
    }
  };

  const handleContribute = async (slug: string) => {
    setBusySlug(slug);
    try {
      await contributeCommunityChallenge(slug, clientId, 1);
      await loadOverview();
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Could not log contribution.");
    } finally {
      setBusySlug(null);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Module 7 — Community Engagement"
        title="Collective Clean-Air Initiatives"
        description="Join neighborhood low-emission challenges and winter-smog education with privacy-safe aggregate progress—built for collective impact, never social-media noise."
        actions={<StatusBadge label="Anonymous Aggregation Active" tone="good" />}
      />

      {loading && <LoadingSpinner label="Loading community initiatives and anonymous aggregates..." />}

      {!loading && error && (
        <ErrorBanner title="Community data unavailable" message={error} onRetry={() => void loadOverview()} />
      )}

      {!loading && data && (
        <>
          {/* Privacy-Safe Collective Aggregate Totals */}
          <Card className="border-brand-200/80 bg-gradient-to-r from-white via-white to-brand-50/70">
            <div className="grid gap-4 sm:grid-cols-4">
              <div>
                <p className="text-xs font-semibold text-ink-subtle">Active Participants</p>
                <p className="mt-1 font-mono text-2xl font-extrabold text-ink">
                  {data.aggregateSummary.activeParticipants}
                </p>
              </div>
              <div>
                <p className="text-xs font-semibold text-ink-subtle">Challenge Units Logged</p>
                <p className="mt-1 font-mono text-2xl font-extrabold text-brand-700">
                  {data.aggregateSummary.totalChallengeUnits}
                </p>
              </div>
              <div>
                <p className="text-xs font-semibold text-ink-subtle">Collective CO₂e Avoided</p>
                <p className="mt-1 font-mono text-2xl font-extrabold text-emerald-700">
                  {data.aggregateSummary.communityCo2eAvoidedKg} kg
                </p>
              </div>
              <div>
                <p className="text-xs font-semibold text-ink-subtle">Collective PM2.5 Avoided</p>
                <p className="mt-1 font-mono text-2xl font-extrabold text-ink">
                  {data.aggregateSummary.communityPm25AvoidedGrams} g
                </p>
              </div>
            </div>

            <div className="mt-4 flex items-center gap-2 rounded-xl border border-brand-200 bg-brand-50/70 px-3.5 py-2.5 text-xs font-medium text-brand-900">
              <Shield className="h-4 w-4 shrink-0 text-brand-700" aria-hidden="true" />
              <span>{data.aggregateSummary.privacyGuarantee}</span>
            </div>
          </Card>

          {/* Local Clean-Air Challenges */}
          <div className="grid gap-4 md:grid-cols-2">
            {data.challenges.map((challenge, idx) => {
              const pct = Math.min(
                100,
                Math.round((challenge.totalContributedUnits / challenge.targetGoalUnits) * 100)
              );
              const isBusy = busySlug === challenge.slug;

              return (
                <ScrollReveal key={challenge.slug} delayMs={idx * 65}>
                  <Card interactive className="flex h-full flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <StatusBadge label={challenge.scope} tone="neutral" />
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-ink-subtle">
                          <Users className="h-3.5 w-3.5 text-brand-600" aria-hidden="true" />
                          {challenge.participantCount} joined
                        </span>
                      </div>
                      <h2 className="mt-3 font-display text-base font-bold text-ink">
                        {challenge.title}
                      </h2>
                      <p className="mt-2 text-sm text-ink-muted">{challenge.goal}</p>
                      <p className="mt-1.5 text-xs text-ink-subtle">{challenge.collectiveImpact}</p>

                      {/* Collective Progress Bar */}
                      <div className="mt-4">
                        <div className="flex justify-between text-[11px] font-semibold text-ink-muted">
                          <span>
                            {challenge.totalContributedUnits} / {challenge.targetGoalUnits}{" "}
                            {challenge.targetUnit}
                          </span>
                          <span>{pct}%</span>
                        </div>
                        <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-slate-200">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-brand-600 to-emeraldAir-500 transition-all duration-300"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        {challenge.joinedByMe && (
                          <p className="mt-1.5 text-[11px] font-semibold text-emerald-700">
                            Your contribution: {challenge.myContributedUnits} {challenge.targetUnit}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-100 pt-3">
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => void handleToggle(challenge.slug)}
                        className={`flex-1 ${
                          challenge.joinedByMe
                            ? "btn-3d-secondary border-emerald-300 bg-emerald-50 text-emerald-900"
                            : "btn-3d-primary"
                        }`}
                      >
                        {challenge.joinedByMe ? (
                          <>
                            <Check className="h-4 w-4" aria-hidden="true" />
                            Joined (Leave)
                          </>
                        ) : (
                          "Join Challenge"
                        )}
                      </button>

                      {challenge.joinedByMe && (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => void handleContribute(challenge.slug)}
                          className="btn-3d-primary !px-3.5"
                        >
                          <Plus className="h-4 w-4" aria-hidden="true" />
                          +1 Log
                        </button>
                      )}
                    </div>
                  </Card>
                </ScrollReveal>
              );
            })}
          </div>

          {/* Winter Smog & Collective Literacy */}
          <div className="grid gap-4 md:grid-cols-3">
            {data.educationalTopics.map((topic, idx) => (
              <ScrollReveal key={topic.id} delayMs={idx * 65}>
                <Card className="flex h-full flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-2 text-brand-700">
                      <BookOpen className="h-4 w-4" aria-hidden="true" />
                      <span className="text-xs font-bold uppercase tracking-wider">
                        Environmental Literacy
                      </span>
                    </div>
                    <h3 className="mt-2 font-display text-base font-bold text-ink">
                      {topic.title}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">{topic.body}</p>
                  </div>
                  <p className="mt-3 border-t border-slate-100 pt-2 text-[11px] font-semibold text-brand-700">
                    Source: {topic.source}
                  </p>
                </Card>
              </ScrollReveal>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
