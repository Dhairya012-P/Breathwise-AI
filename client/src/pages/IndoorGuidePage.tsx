import { AlertCircle, CheckCircle2, HelpCircle, Home } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { ApiClientError, fetchIndoorGuidance } from "../api/client";
import { Card } from "../components/ui/Card";
import { ErrorBanner } from "../components/ui/ErrorBanner";
import { LoadingSpinner } from "../components/ui/LoadingSpinner";
import { PageHeader } from "../components/ui/PageHeader";
import { ScrollReveal } from "../components/ui/ScrollReveal";
import { StatusBadge } from "../components/ui/StatusBadge";
import { useAppDraft } from "../context/AppDraftContext";
import type { EvidenceGrade, IndoorGuidanceResponse } from "../types/protection";

export default function IndoorGuidePage() {
  const { clientId, profile } = useAppDraft();
  const [gradeFilter, setGradeFilter] = useState<"all" | EvidenceGrade>("all");
  const [onlyHomeMatched, setOnlyHomeMatched] = useState(false);
  const [data, setData] = useState<IndoorGuidanceResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadGuidance = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const hasCoords =
        typeof profile.location.latitude === "number" &&
        typeof profile.location.longitude === "number";
      const res = await fetchIndoorGuidance({
        clientId,
        locationOverride: hasCoords
          ? {
              name: profile.location.name || "Selected Location",
              country: profile.location.country,
              latitude: profile.location.latitude!,
              longitude: profile.location.longitude!,
            }
          : undefined,
      });
      setData(res);
    } catch (err) {
      setError(
        err instanceof ApiClientError
          ? err.message
          : "Unable to load personalized indoor guidance."
      );
    } finally {
      setLoading(false);
    }
  }, [clientId, profile.location]);

  useEffect(() => {
    void loadGuidance();
  }, [loadGuidance]);

  const items = data
    ? data.items.filter((item) => {
        if (gradeFilter !== "all" && item.grade !== gradeFilter) return false;
        if (onlyHomeMatched && !item.matchedToHome) return false;
        return true;
      })
    : [];

  const gradeBadge = (grade: EvidenceGrade) => {
    if (grade === "Strong Evidence") return <StatusBadge label="Strong Evidence" tone="good" />;
    if (grade === "Conditional") return <StatusBadge label="Conditional" tone="warning" />;
    return <StatusBadge label="Limited Effectiveness" tone="danger" />;
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Module 4 — Indoor Air Quality Assistant"
        title="Evidence-Graded Indoor Protection"
        description="Equipment-aware indoor guidance grouped by scientific strength—separating proven filtration & source control from conditional practices and common myths."
        actions={
          <div className="flex flex-wrap gap-2">
            <StatusBadge
              label={
                data?.equipmentSummary.hasHepaPurifier
                  ? `HEPA (${data.equipmentSummary.purifierCount || 1})`
                  : "No HEPA Logged"
              }
              tone={data?.equipmentSummary.hasHepaPurifier ? "good" : "neutral"}
            />
            {data?.aqiContext.aqi !== null && data?.aqiContext.aqi !== undefined && (
              <StatusBadge label={`Outdoor AQI: ${data.aqiContext.aqi}`} tone="warning" />
            )}
          </div>
        }
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {(
            [
              ["all", "All Interventions"],
              ["Strong Evidence", "Strong Evidence"],
              ["Conditional", "Conditional"],
              ["Limited Effectiveness", "Limited / Myths"],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setGradeFilter(key)}
              className={`rounded-full px-4 py-1.5 text-xs font-bold transition ${
                gradeFilter === key
                  ? "bg-gradient-to-r from-brand-600 to-emeraldAir-600 text-white shadow-sm"
                  : "border border-slate-200 bg-white text-ink-muted hover:border-brand-300"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <label className="flex cursor-pointer items-center gap-2 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-ink">
          <input
            type="checkbox"
            checked={onlyHomeMatched}
            onChange={(e) => setOnlyHomeMatched(e.target.checked)}
            className="h-3.5 w-3.5 rounded text-brand-600"
          />
          <span>Matched to my home setup only</span>
        </label>
      </div>

      {loading && <LoadingSpinner label="Evaluating indoor interventions for your household..." />}

      {!loading && error && (
        <ErrorBanner title="Could not load indoor guide" message={error} onRetry={() => void loadGuidance()} />
      )}

      {!loading && !error && (
        <div className="grid gap-4 md:grid-cols-2">
          {items.map((item, idx) => (
            <ScrollReveal key={item.id} delayMs={idx * 55}>
              <Card interactive className="flex h-full flex-col justify-between">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      {item.grade === "Strong Evidence" ? (
                        <CheckCircle2 className="h-5 w-5 shrink-0 text-emeraldAir-600" />
                      ) : item.grade === "Conditional" ? (
                        <HelpCircle className="h-5 w-5 shrink-0 text-amber-600" />
                      ) : (
                        <AlertCircle className="h-5 w-5 shrink-0 text-rose-600" />
                      )}
                      <h2 className="font-display text-base font-bold text-ink">{item.title}</h2>
                    </div>
                    {gradeBadge(item.grade)}
                  </div>

                  <div className="mt-2.5 rounded-xl border border-brand-100 bg-brand-50/70 px-3 py-2 text-xs font-medium text-brand-950">
                    <Home className="mr-1.5 inline h-3.5 w-3.5 text-brand-700" />
                    {item.personalizedNote}
                  </div>

                  <p className="mt-3 text-sm leading-relaxed text-ink-muted">{item.summary}</p>
                  <p className="mt-2 text-xs leading-relaxed text-ink-subtle">
                    <strong className="text-ink">Limitations:</strong> {item.limitations}
                  </p>
                </div>

                <p className="mt-4 border-t border-slate-100 pt-2.5 text-[11px] font-semibold text-brand-700">
                  Source: {item.source}
                </p>
              </Card>
            </ScrollReveal>
          ))}
        </div>
      )}
    </div>
  );
}
