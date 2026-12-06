import {
  Bot,
  BookOpen,
  Clock,
  HelpCircle,
  Send,
  ShieldAlert,
  Sparkles,
  Trash2,
} from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import {
  ApiClientError,
  clearAdvisorSessionsApi,
  fetchAdvisorSessions,
  requestAdvisorRecommendation,
} from "../api/client";
import { Card } from "../components/ui/Card";
import { EmptyState } from "../components/ui/EmptyState";
import { ErrorBanner } from "../components/ui/ErrorBanner";
import { LoadingSpinner } from "../components/ui/LoadingSpinner";
import { PageHeader } from "../components/ui/PageHeader";
import { ScrollReveal } from "../components/ui/ScrollReveal";
import { StatusBadge } from "../components/ui/StatusBadge";
import { useAppDraft } from "../context/AppDraftContext";
import type { AdvisorRecommendResult, RecommendationItem } from "../types/advisor";

const SAMPLE_QUESTIONS = [
  "Is it safe for children or elderly relatives to go outside this morning?",
  "How should I adjust my daily commute during high PM2.5 smog?",
  "When is the least risky time to ventilate our apartment today?",
];

function priorityTone(priority: RecommendationItem["priority"]) {
  if (priority === "High") return "danger" as const;
  if (priority === "Medium") return "warning" as const;
  return "neutral" as const;
}

function evidenceTone(grade: RecommendationItem["evidenceGrade"]) {
  if (grade === "Strong Evidence") return "good" as const;
  if (grade === "Conditional") return "warning" as const;
  return "danger" as const;
}

function riskTone(risk: AdvisorRecommendResult["response"]["riskLevel"]) {
  if (risk === "Low") return "good" as const;
  if (risk === "Moderate") return "warning" as const;
  return "danger" as const;
}

export default function AdvisorPage() {
  const { clientId, profile, applyPreset } = useAppDraft();
  const [question, setQuestion] = useState("");
  const [result, setResult] = useState<AdvisorRecommendResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Restore latest saved session on mount if available
  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const sessions = await fetchAdvisorSessions(clientId);
        if (!active || sessions.length === 0) return;
        const latest = sessions[0];
        const lastAssistant = [...latest.messages]
          .reverse()
          .find((m) => m.role === "assistant" && m.structuredResponse);
        if (lastAssistant?.structuredResponse) {
          setResult({
            sessionId: latest._id,
            engineMode: lastAssistant.engineMode ?? "deterministic-fallback",
            telemetryContext: {
              location: {
                name: latest.locationName,
                country: profile.location.country,
                latitude: profile.location.latitude ?? 0,
                longitude: profile.location.longitude ?? 0,
                timezone: profile.location.timezone ?? "UTC",
              },
              current: {
                aqi: null,
                europeanAqi: null,
                pm25: null,
                pm10: null,
                no2: null,
                ozone: null,
                severity: "Unavailable",
                dominantPollutant: "Unknown",
              },
              weather: {
                temperatureC: null,
                humidityPct: null,
                windSpeedKmh: null,
                windDirectionDeg: null,
                stagnationRisk: "Moderate",
                stagnationNote: "",
              },
              provenance: {
                provider: "Previous Session",
                attribution: "",
                fetchedAt: latest.updatedAt,
                observationTime: null,
                isCached: true,
              },
            },
            response: lastAssistant.structuredResponse,
            messages: latest.messages,
          });
        }
      } catch {
        // Ignore session hydration error silently
      }
    })();
    return () => {
      active = false;
    };
  }, [clientId, profile.location.country, profile.location.latitude, profile.location.longitude, profile.location.timezone]);

  const runAdvisor = async (customQuestion?: string, forceNewSession = false) => {
    if (
      typeof profile.location.latitude !== "number" ||
      typeof profile.location.longitude !== "number"
    ) {
      setError(
        "Please select a city in Air Quality Details or load a demo persona on the left so recommendations use real local AQI."
      );
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const res = await requestAdvisorRecommendation({
        clientId,
        question: customQuestion?.trim() || undefined,
        sessionId: forceNewSession ? undefined : result?.sessionId,
        locationOverride: {
          name: profile.location.name || "Selected Location",
          country: profile.location.country,
          latitude: profile.location.latitude,
          longitude: profile.location.longitude,
        },
      });
      setResult(res);
      if (customQuestion) setQuestion("");
    } catch (err) {
      setError(
        err instanceof ApiClientError
          ? err.message
          : "Failed to generate personalized recommendations."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void runAdvisor(question || undefined, false);
  };

  const handleClearHistory = async () => {
    await clearAdvisorSessionsApi(clientId);
    setResult(null);
    setError(null);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Module 2 — Personalized GenAI Advisor"
        title="Context-Aware Environmental Advisor"
        description="Generates prioritized recommendations grounded strictly in validated Open-Meteo telemetry and your MongoDB household profile."
        actions={
          result ? (
            <StatusBadge
              label={
                result.engineMode === "gemini-live"
                  ? "Gemini AI (Structured JSON)"
                  : "Deterministic Grounded Fallback"
              }
              tone={result.engineMode === "gemini-live" ? "good" : "neutral"}
            />
          ) : (
            <StatusBadge label="Grounded Engine Ready" tone="good" />
          )
        }
      />

      <div className="grid gap-5 lg:grid-cols-12">
        {/* Left: Profile Context & Quick Persona Switch */}
        <ScrollReveal className="lg:col-span-4">
          <Card className="h-full space-y-4">
            <div>
              <h2 className="font-display text-base font-bold text-ink">
                Profile Context Used by Advisor
              </h2>
              <ul className="mt-3 space-y-2 text-xs text-ink-muted">
                <li>
                  <strong className="text-ink">Location:</strong>{" "}
                  {profile.location.name || "Not selected yet"}
                </li>
                <li>
                  <strong className="text-ink">Role:</strong>{" "}
                  <span className="capitalize">{profile.occupationType.replace("_", " ")}</span>
                </li>
                <li>
                  <strong className="text-ink">Commute:</strong>{" "}
                  <span className="capitalize">{profile.commute.mode.replace("_", " ")}</span> (
                  {profile.commute.oneWayKm} km)
                </li>
                <li>
                  <strong className="text-ink">Household:</strong> {profile.household.totalMembers}{" "}
                  members
                  {profile.household.hasChildrenUnder12 ? ", children <12" : ""}
                  {profile.household.hasElderlyOver60 ? ", adults 60+" : ""}
                  {profile.household.hasRespiratorySensitivity ? ", sensitive airways" : ""}
                </li>
                <li>
                  <strong className="text-ink">Equipment:</strong>{" "}
                  {profile.equipment.hasHepaPurifier
                    ? `HEPA (${profile.equipment.purifierCount})`
                    : "No HEPA"}{" "}
                  • {profile.equipment.hasKitchenExhaust ? "Kitchen Exhaust" : "No Exhaust"}
                </li>
              </ul>
              <Link
                to="/onboarding"
                className="mt-3 inline-block text-xs font-bold text-brand-700 hover:underline"
              >
                Edit household profile →
              </Link>
            </div>

            <div className="border-t border-slate-100 pt-3">
              <p className="text-xs font-semibold text-ink-subtle">
                Compare Contrasting Personas:
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => void applyPreset("student")}
                  className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-ink-muted hover:border-brand-400 hover:text-brand-800"
                >
                  Aarav (Student)
                </button>
                <button
                  type="button"
                  onClick={() => void applyPreset("senior")}
                  className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-ink-muted hover:border-brand-400 hover:text-brand-800"
                >
                  Mrs. Verma (Senior)
                </button>
              </div>
            </div>

            {result && (
              <button
                type="button"
                onClick={() => void handleClearHistory()}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-700 hover:underline"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Clear conversation session
              </button>
            )}
          </Card>
        </ScrollReveal>

        {/* Right: Prompt Bar + Structured Recommendations */}
        <ScrollReveal delayMs={80} className="space-y-5 lg:col-span-8">
          <Card className="space-y-4">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-600 to-indigo-600 text-white shadow-sm">
                  <Bot className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <h2 className="font-display text-base font-bold text-ink">
                    Personalized Guidance & Follow-Up Q&A
                  </h2>
                  <p className="text-xs text-ink-subtle">
                    Generates structured actions or answers specific household questions
                  </p>
                </div>
              </div>

              <button
                type="button"
                disabled={loading}
                onClick={() => void runAdvisor(undefined, true)}
                className="btn-3d-primary !px-4 !py-2 !text-xs"
              >
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                Generate Daily Plan
              </button>
            </div>

            <div className="flex flex-wrap gap-2">
              {SAMPLE_QUESTIONS.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => setQuestion(q)}
                  className="rounded-xl border border-brand-200 bg-brand-50/60 px-3 py-1.5 text-left text-xs font-medium text-brand-900 transition hover:bg-brand-100"
                >
                  {q}
                </button>
              ))}
            </div>

            <form onSubmit={handleSubmit} className="flex flex-col gap-2.5 sm:flex-row">
              <input
                type="text"
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder="Ask a follow-up question (e.g., Should I open windows at 2 PM?)..."
                aria-label="Ask the environmental advisor"
                className="flex-1 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm shadow-xs focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200"
              />
              <button type="submit" disabled={loading} className="btn-3d-primary shrink-0">
                <Send className="h-4 w-4" aria-hidden="true" />
                {loading ? "Analyzing..." : "Ask Advisor"}
              </button>
            </form>
          </Card>

          {loading && (
            <LoadingSpinner label="Ground-checking live telemetry and generating tailored recommendations..." />
          )}

          {!loading && error && (
            <ErrorBanner
              title="Cannot generate advisory yet"
              message={error}
              onRetry={() => void runAdvisor(question || undefined, false)}
            />
          )}

          {!loading && !error && !result && (
            <EmptyState
              title="Ready to Generate Your Tailored Plan"
              description="Click 'Generate Daily Plan' above or ask a specific question to receive prioritized, evidence-graded actions built from live air quality and your profile."
              icon={<Bot className="h-8 w-8 text-brand-600" aria-hidden="true" />}
            />
          )}

          {!loading && result && (
            <div className="space-y-4">
              {/* Executive Risk Summary */}
              <Card className="border-brand-200/80 bg-gradient-to-br from-white via-white to-brand-50/70">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <StatusBadge
                    label={`Risk Level: ${result.response.riskLevel}`}
                    tone={riskTone(result.response.riskLevel)}
                  />
                  {result.telemetryContext.current.aqi !== null && (
                    <span className="font-mono text-xs font-semibold text-ink-muted">
                      Grounded in AQI {result.telemetryContext.current.aqi} • PM2.5{" "}
                      {result.telemetryContext.current.pm25?.toFixed(1) ?? "—"} µg/m³
                    </span>
                  )}
                </div>
                <p className="mt-3 text-sm leading-relaxed text-ink">{result.response.summary}</p>
              </Card>

              {/* Prioritized Recommendation Cards */}
              {result.response.recommendations.map((rec, idx) => (
                <ScrollReveal key={`${rec.id}-${idx}`} delayMs={idx * 55}>
                  <Card interactive>
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <h3 className="font-display text-base font-bold text-ink">{rec.title}</h3>
                      <div className="flex flex-wrap gap-1.5">
                        <StatusBadge
                          label={`${rec.priority} Priority`}
                          tone={priorityTone(rec.priority)}
                        />
                        <StatusBadge
                          label={rec.evidenceGrade}
                          tone={evidenceTone(rec.evidenceGrade)}
                        />
                      </div>
                    </div>

                    <dl className="mt-3 grid gap-2.5 text-xs sm:grid-cols-2">
                      <div className="rounded-xl bg-canvas/80 p-3">
                        <dt className="font-bold text-ink">What to do</dt>
                        <dd className="mt-1 text-ink-muted">{rec.whatToDo}</dd>
                      </div>
                      <div className="rounded-xl bg-canvas/80 p-3">
                        <dt className="font-bold text-ink">Why it matters</dt>
                        <dd className="mt-1 text-ink-muted">{rec.whyItMatters}</dd>
                      </div>
                      <div className="rounded-xl bg-canvas/80 p-3">
                        <dt className="flex items-center gap-1 font-bold text-ink">
                          <Clock className="h-3.5 w-3.5 text-brand-600" />
                          When to do it
                        </dt>
                        <dd className="mt-1 text-ink-muted">{rec.whenToDoIt}</dd>
                      </div>
                      <div className="rounded-xl bg-canvas/80 p-3">
                        <dt className="font-bold text-ink">Expected benefit</dt>
                        <dd className="mt-1 text-ink-muted">{rec.expectedBenefit}</dd>
                      </div>
                    </dl>

                    <p className="mt-3 text-xs text-ink-subtle">
                      <strong className="text-ink">Assumptions & Limitations:</strong>{" "}
                      {rec.assumptionsAndLimitations}
                    </p>
                    <p className="mt-1.5 flex items-center gap-1.5 text-[11px] font-semibold text-brand-700">
                      <BookOpen className="h-3.5 w-3.5 shrink-0" />
                      Sources: {rec.sources.join(" • ")}
                    </p>
                  </Card>
                </ScrollReveal>
              ))}

              {/* Follow-up Suggestions */}
              {result.response.followUpSuggestions.length > 0 && (
                <Card padding="sm">
                  <p className="flex items-center gap-1.5 text-xs font-bold text-ink">
                    <HelpCircle className="h-4 w-4 text-brand-600" />
                    Suggested Follow-Up Questions:
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {result.response.followUpSuggestions.map((s) => (
                      <button
                        key={s}
                        type="button"
                        disabled={loading}
                        onClick={() => void runAdvisor(s, false)}
                        className="rounded-xl border border-brand-200 bg-white px-3 py-1.5 text-left text-xs font-semibold text-brand-800 hover:bg-brand-50"
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </Card>
              )}

              {/* Uncertainty & Medical Safety */}
              <Card padding="sm" className="space-y-2 border-slate-200 bg-white/95 text-xs">
                {result.response.uncertaintyNotes.length > 0 && (
                  <div>
                    <p className="font-bold text-ink">Transparency & Uncertainty Notes:</p>
                    <ul className="mt-1 list-disc space-y-0.5 pl-4 text-ink-muted">
                      {result.response.uncertaintyNotes.map((note) => (
                        <li key={note}>{note}</li>
                      ))}
                    </ul>
                  </div>
                )}
                <div className="flex items-start gap-2 border-t border-slate-100 pt-2 text-ink-muted">
                  <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />
                  <span>{result.response.disclaimer}</span>
                </div>
              </Card>
            </div>
          )}
        </ScrollReveal>
      </div>
    </div>
  );
}
