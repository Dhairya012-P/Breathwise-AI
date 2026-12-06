import { CalendarClock, Clock, Info, MapPin, Printer, RefreshCw } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ApiClientError, fetchDynamicRoutine } from "../api/client";
import { Card } from "../components/ui/Card";
import { EmptyState } from "../components/ui/EmptyState";
import { ErrorBanner } from "../components/ui/ErrorBanner";
import { LoadingSpinner } from "../components/ui/LoadingSpinner";
import { PageHeader } from "../components/ui/PageHeader";
import { ScrollReveal } from "../components/ui/ScrollReveal";
import { StatusBadge } from "../components/ui/StatusBadge";
import { useAppDraft } from "../context/AppDraftContext";
import type { DynamicRoutineResponse, RoutineCategory } from "../types/protection";
import { SEVERITY_META } from "../utils/aqiMeta";

export default function RoutinePlannerPage() {
  const { clientId, profile } = useAppDraft();
  const [filter, setFilter] = useState<"all" | RoutineCategory>("all");
  const [routine, setRoutine] = useState<DynamicRoutineResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadRoutine = useCallback(async () => {
    const { latitude, longitude, name, country } = profile.location;
    if (typeof latitude !== "number" || typeof longitude !== "number") {
      setRoutine(null);
      setError(null);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const data = await fetchDynamicRoutine({
        clientId,
        locationOverride: {
          name: name || "Selected Location",
          country,
          latitude,
          longitude,
        },
      });
      setRoutine(data);
    } catch (err) {
      setError(
        err instanceof ApiClientError
          ? err.message
          : "Unable to build dynamic routine right now."
      );
      setRoutine(null);
    } finally {
      setLoading(false);
    }
  }, [clientId, profile.location]);

  useEffect(() => {
    void loadRoutine();
  }, [loadRoutine]);

  const blocks = routine
    ? filter === "all"
      ? routine.blocks
      : routine.blocks.filter((b) => b.category === filter)
    : [];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Module 3 — Smart Daily Routine Planner"
        title="Adaptive Daily Schedule"
        description="Dynamic windows for outdoor activity, indoor exercise swaps, lower-emission commuting, ventilation, and family protection computed from live Open-Meteo curves."
        actions={
          routine ? (
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => void loadRoutine()}
                disabled={loading}
                className="btn-3d-secondary !px-3.5 !py-2 !text-xs"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
                Recompute
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="btn-3d-secondary !px-3.5 !py-2 !text-xs"
              >
                <Printer className="h-3.5 w-3.5" />
                Print Plan
              </button>
            </div>
          ) : (
            <StatusBadge label="Live Routine Engine" tone="good" />
          )
        }
      />

      {loading && <LoadingSpinner label="Computing safest daytime windows from hourly PM2.5..." />}

      {!loading && error && (
        <ErrorBanner title="Could not compute routine" message={error} onRetry={() => void loadRoutine()} />
      )}

      {!loading && !error && !routine && (
        <EmptyState
          title="Select a City to Generate Your Dynamic Routine"
          description="Your daily routine adapts to live hourly PM2.5 dispersion curves and your commute/household setup."
          icon={<MapPin className="h-8 w-8 text-brand-600" aria-hidden="true" />}
          action={
            <Link to="/air-quality" className="btn-3d-primary">
              Select Location
            </Link>
          }
        />
      )}

      {!loading && !error && routine && (
        <>
          {/* Live Dispersion Windows Banner */}
          <Card className="border-brand-200/80 bg-gradient-to-r from-white via-white to-brand-50/70">
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <p className="text-xs font-semibold text-ink-subtle">Location & Severity</p>
                <div className="mt-1 flex flex-wrap items-center gap-2">
                  <span className="font-display text-base font-bold text-ink">
                    {routine.locationName}
                  </span>
                  <StatusBadge
                    label={SEVERITY_META[routine.current.severity].label}
                    tone={SEVERITY_META[routine.current.severity].badgeTone}
                  />
                </div>
              </div>
              <div>
                <p className="text-xs font-semibold text-emeraldAir-700">Safest Daytime Window</p>
                <p className="mt-1 font-mono text-sm font-bold text-ink">
                  {routine.windows.safestDaytimeWindow}
                </p>
              </div>
              <div>
                <p className="text-xs font-semibold text-rose-700">Peak Pollution Window</p>
                <p className="mt-1 font-mono text-sm font-bold text-ink">
                  {routine.windows.peakPollutionWindow}
                </p>
              </div>
            </div>
          </Card>

          <div className="flex flex-wrap gap-2">
            {(
              [
                ["all", "All Blocks"],
                ["outdoor", "Outdoor & Exercise"],
                ["commute", "Commuting"],
                ["ventilation", "Ventilation"],
                ["family", "Family Care"],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setFilter(key)}
                className={`rounded-full px-4 py-1.5 text-xs font-bold transition ${
                  filter === key
                    ? "bg-gradient-to-r from-brand-600 to-emeraldAir-600 text-white shadow-sm"
                    : "border border-slate-200 bg-white text-ink-muted hover:border-brand-300"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {blocks.map((block, idx) => (
              <ScrollReveal key={block.id} delayMs={idx * 70}>
                <Card interactive className="flex h-full flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-700">
                        <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                        {block.windowLabel}
                      </span>
                      <StatusBadge
                        label={`${block.priority} Priority`}
                        tone={
                          block.priority === "High"
                            ? "danger"
                            : block.priority === "Medium"
                              ? "warning"
                              : "neutral"
                        }
                      />
                    </div>
                    <h2 className="mt-2.5 font-display text-base font-bold text-ink">
                      {block.title}
                    </h2>
                    <p className="mt-2 text-sm leading-relaxed text-ink">{block.action}</p>
                  </div>
                  <p className="mt-3 border-t border-slate-100 pt-2.5 text-xs text-ink-muted">
                    <CalendarClock className="mr-1 inline h-3.5 w-3.5 text-brand-600" />
                    {block.reason}
                  </p>
                </Card>
              </ScrollReveal>
            ))}
          </div>

          <Card padding="sm" className="border-brand-200 bg-brand-50/60">
            <p className="flex items-center gap-2 text-xs font-medium text-brand-900">
              <Info className="h-4 w-4 shrink-0 text-brand-700" aria-hidden="true" />
              Routine blocks update automatically whenever your location, live hourly PM2.5 curve,
              or household profile changes ({routine.provenance.provider}).
            </p>
          </Card>
        </>
      )}
    </div>
  );
}
