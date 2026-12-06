import { ArrowRight, Bike, Bus, Flame, Leaf, ShieldAlert, Zap } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ApiClientError, fetchSustainabilityAlternatives } from "../api/client";
import { Card } from "../components/ui/Card";
import { ErrorBanner } from "../components/ui/ErrorBanner";
import { LoadingSpinner } from "../components/ui/LoadingSpinner";
import { PageHeader } from "../components/ui/PageHeader";
import { ScrollReveal } from "../components/ui/ScrollReveal";
import { StatusBadge } from "../components/ui/StatusBadge";
import { useAppDraft } from "../context/AppDraftContext";
import type { SustainabilityAlternativesResponse } from "../types/impact";

type SwapCategory = "all" | "commute" | "energy" | "waste";

const CATEGORY_ICON = {
  commute: Bus,
  energy: Zap,
  waste: Flame,
} as const;

export default function SustainabilityPage() {
  const { clientId, profile } = useAppDraft();
  const [category, setCategory] = useState<SwapCategory>("all");
  const [data, setData] = useState<SustainabilityAlternativesResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadAlternatives = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const hasCoords =
        typeof profile.location.latitude === "number" &&
        typeof profile.location.longitude === "number";
      const res = await fetchSustainabilityAlternatives({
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
          : "Unable to load localized sustainable alternatives."
      );
    } finally {
      setLoading(false);
    }
  }, [clientId, profile.location]);

  useEffect(() => {
    void loadAlternatives();
  }, [loadAlternatives]);

  const filtered = data
    ? category === "all"
      ? data.alternatives
      : data.alternatives.filter((item) => item.category === category)
    : [];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Module 5 — Sustainability & Low-Emission Alternatives"
        title="Practical Low-Emission Swaps"
        description="Localized alternatives for commuting, household energy, and waste disposal—adapting to your transit access and live air-quality safety guardrails."
        actions={
          <Link to="/impact" className="btn-3d-primary !px-4 !py-2 !text-xs">
            Open Impact Calculator <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        }
      />

      {data?.context.highSmogGuardrailActive && (
        <Card padding="sm" className="border-amber-200 bg-amber-50/80">
          <p className="flex items-center gap-2 text-xs font-semibold text-amber-950">
            <ShieldAlert className="h-4 w-4 shrink-0 text-amber-700" />
            Live AQI ({data.context.aqi}) safety guardrail active: prioritizing enclosed transit,
            carpooling, and zero burning over exposed outdoor cycling.
          </p>
        </Card>
      )}

      {data?.context.noMetroConstraint && (
        <Card padding="sm" className="border-brand-200 bg-brand-50/70">
          <p className="text-xs font-semibold text-brand-900">
            Accessibility filter active: Your profile notes limited metro/rail access—prioritizing
            bus routes, carpooling, clean energy, and zero-burn practices.
          </p>
        </Card>
      )}

      <div className="flex flex-wrap gap-2">
        {(
          [
            ["all", "All Alternatives"],
            ["commute", "Commute & Mobility"],
            ["energy", "Energy & Cooking"],
            ["waste", "Zero Open Burning"],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setCategory(key)}
            className={`rounded-full px-4 py-1.5 text-xs font-bold transition ${
              category === key
                ? "bg-gradient-to-r from-brand-600 to-emeraldAir-600 text-white shadow-sm"
                : "border border-slate-200 bg-white text-ink-muted hover:border-brand-300"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {loading && <LoadingSpinner label="Tailoring low-emission alternatives to your city..." />}

      {!loading && error && (
        <ErrorBanner title="Could not load alternatives" message={error} onRetry={() => void loadAlternatives()} />
      )}

      {!loading && !error && (
        <div className="grid gap-4 md:grid-cols-2">
          {filtered.map((item, idx) => {
            const Icon =
              item.id === "carpool-active" ? Bike : CATEGORY_ICON[item.category];
            return (
              <ScrollReveal key={item.id} delayMs={idx * 65}>
                <Card interactive className="flex h-full flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-emeraldAir-500 to-brand-600 text-white shadow-sm">
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </div>
                      <div className="flex gap-1.5">
                        <StatusBadge label={item.priority} tone={item.priority === "High" ? "danger" : "neutral"} />
                        <StatusBadge label={item.category} tone="neutral" />
                      </div>
                    </div>
                    <h2 className="mt-3.5 font-display text-base font-bold text-ink">
                      {item.title}
                    </h2>
                    <p className="mt-1 text-xs font-semibold text-brand-700">
                      {item.accessibilityNote}
                    </p>
                    <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                      {item.description}
                    </p>
                    {item.aqiGuardrail && (
                      <div className="mt-3 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50/70 p-2.5 text-xs text-amber-950">
                        <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
                        <span>{item.aqiGuardrail}</span>
                      </div>
                    )}
                  </div>

                  <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-ink-subtle">
                      <Leaf className="h-3.5 w-3.5 text-emeraldAir-600" />
                      {data?.context.locationName ?? "General profile"}
                    </span>
                    <Link
                      to={`/impact?action=${item.recommendedActionType}`}
                      className="inline-flex items-center gap-1 text-xs font-bold text-brand-700 hover:underline"
                    >
                      Log This Action <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </Card>
              </ScrollReveal>
            );
          })}
        </div>
      )}
    </div>
  );
}
