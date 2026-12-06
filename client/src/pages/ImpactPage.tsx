import {
  BarChart3,
  ChevronDown,
  ChevronUp,
  PlusCircle,
  ShieldCheck,
  Trash2,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import { useSearchParams } from "react-router-dom";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  ApiClientError,
  createActionLog,
  deleteActionLogApi,
  fetchEmissionFactors,
  fetchImpactSummary,
} from "../api/client";
import { Card } from "../components/ui/Card";
import { EmptyState } from "../components/ui/EmptyState";
import { ErrorBanner } from "../components/ui/ErrorBanner";
import { LoadingSpinner } from "../components/ui/LoadingSpinner";
import { PageHeader } from "../components/ui/PageHeader";
import { ScrollReveal } from "../components/ui/ScrollReveal";
import { StatusBadge } from "../components/ui/StatusBadge";
import { useAppDraft } from "../context/AppDraftContext";
import type { ActionType, EmissionFactorRow, ImpactSummaryResponse } from "../types/impact";

const ACTION_OPTIONS: Array<{ value: ActionType; label: string; unitLabel: string; defaultQty: number }> = [
  { value: "car_to_metro", label: "Commute Swap: Solo Car → Metro / Rail", unitLabel: "Distance (km)", defaultQty: 12 },
  { value: "car_to_bus", label: "Commute Swap: Solo Car → Public Bus", unitLabel: "Distance (km)", defaultQty: 10 },
  { value: "motorcycle_to_bus", label: "Commute Swap: Motorcycle → Public Bus", unitLabel: "Distance (km)", defaultQty: 12 },
  { value: "car_to_carpool", label: "Commute Swap: Solo Car → Carpool", unitLabel: "Distance (km)", defaultQty: 14 },
  { value: "car_to_cycle_walk", label: "Commute Swap: Solo Car → Cycle / Walk", unitLabel: "Distance (km)", defaultQty: 5 },
  { value: "avoided_open_burning", label: "Avoided Open Leaf / Waste Burning", unitLabel: "Dry Waste Avoided (kg)", defaultQty: 4 },
  { value: "hepa_session", label: "Indoor HEPA Air Purifier Session", unitLabel: "Duration (hours)", defaultQty: 6 },
  { value: "indoor_workout_or_n95", label: "Indoor Exercise Swap or Fitted N95 Travel", unitLabel: "Duration (hours)", defaultQty: 2 },
  { value: "measured_indoor_sensor", label: "Measured Indoor PM2.5 Reduction (Sensor)", unitLabel: "Duration (hours)", defaultQty: 4 },
];

export default function ImpactPage() {
  const { clientId, envReport } = useAppDraft();
  const [searchParams] = useSearchParams();

  const initialAction = (searchParams.get("action") as ActionType) || "car_to_metro";
  const validInitial = ACTION_OPTIONS.some((o) => o.value === initialAction)
    ? initialAction
    : "car_to_metro";

  const [actionType, setActionType] = useState<ActionType>(validInitial);
  const [quantity, setQuantity] = useState(
    ACTION_OPTIONS.find((o) => o.value === validInitial)?.defaultQty ?? 10
  );
  const [measuredBefore, setMeasuredBefore] = useState(110);
  const [measuredAfter, setMeasuredAfter] = useState(45);
  const [notes, setNotes] = useState("");

  const [data, setData] = useState<ImpactSummaryResponse | null>(null);
  const [factors, setFactors] = useState<EmissionFactorRow[]>([]);
  const [showAssumptions, setShowAssumptions] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const selectedMeta = ACTION_OPTIONS.find((o) => o.value === actionType) ?? ACTION_OPTIONS[0];

  const loadImpact = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [summaryRes, factorRes] = await Promise.all([
        fetchImpactSummary(clientId),
        fetchEmissionFactors(),
      ]);
      setData(summaryRes);
      setFactors(factorRes);
    } catch (err) {
      setError(
        err instanceof ApiClientError ? err.message : "Unable to load impact summary."
      );
    } finally {
      setLoading(false);
    }
  }, [clientId]);

  useEffect(() => {
    void loadImpact();
  }, [loadImpact]);

  const handleActionChange = (nextType: ActionType) => {
    setActionType(nextType);
    const meta = ACTION_OPTIONS.find((o) => o.value === nextType);
    if (meta) setQuantity(meta.defaultQty);
  };

  const handleLogSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      await createActionLog({
        clientId,
        actionType,
        quantity,
        outdoorPm25UgM3: envReport?.current.pm25 ?? undefined,
        ...(actionType === "measured_indoor_sensor"
          ? {
              measuredIndoorPmBefore: measuredBefore,
              measuredIndoorPmAfter: measuredAfter,
            }
          : {}),
        notes: notes.trim() || undefined,
      });
      setNotes("");
      await loadImpact();
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Failed to log action.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (logId: string) => {
    try {
      await deleteActionLogApi(clientId, logId);
      await loadImpact();
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Could not delete log entry.");
    }
  };

  const chartData = useMemo(() => {
    if (!data) return [];
    return [...data.logs]
      .slice(0, 8)
      .reverse()
      .map((l, idx) => ({
        name: `#${idx + 1} ${l.actionType.replace(/_/g, " ").slice(0, 12)}`,
        co2eKg: l.calculatedImpact.emissionsAvoided.co2eKg,
        exposure10Ug: Number(
          (l.calculatedImpact.personalExposureReduction.avoidedInhaledPm25Ug / 10).toFixed(2)
        ),
      }));
  }, [data]);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Module 6 — Transparent Impact Calculator"
        title="Direct Environmental & Exposure Impact"
        description="Log commute swaps, indoor filtration, and avoided burning while strictly separating emissions avoided, indoor air improvements, and personal exposure reduction."
        actions={
          <StatusBadge
            label={
              envReport?.current.pm25 != null
                ? `Using Live PM2.5 (${envReport.current.pm25.toFixed(1)} µg/m³)`
                : "Using Baseline PM2.5 (50 µg/m³)"
            }
            tone={envReport?.current.pm25 != null ? "good" : "neutral"}
          />
        }
      />

      {loading && <LoadingSpinner label="Loading logged actions and impact totals..." />}

      {!loading && error && (
        <ErrorBanner title="Impact error" message={error} onRetry={() => void loadImpact()} />
      )}

      {!loading && data && (
        <>
          {/* 3 Strictly Separated Impact Panels */}
          <div className="grid gap-4 lg:grid-cols-3">
            <ScrollReveal delayMs={0}>
              <Card interactive className="h-full border-emerald-200/80">
                <StatusBadge label="1. Environmental Emissions" tone="good" />
                <h2 className="mt-3 font-display text-lg font-bold text-ink">
                  Estimated Emissions Reduction
                </h2>
                <p className="mt-2 font-mono text-2xl font-extrabold text-emerald-700">
                  {data.summary.emissionsAvoided.co2eKg.toFixed(2)} kg CO₂e
                </p>
                <p className="mt-1 font-mono text-xs text-ink-subtle">
                  {data.summary.emissionsAvoided.pm25Grams.toFixed(2)} g PM2.5 •{" "}
                  {data.summary.emissionsAvoided.noxGrams.toFixed(2)} g NOₓ avoided
                </p>
                <p className="mt-3 text-xs leading-relaxed text-ink-muted">
                  Pollution prevented from entering outdoor air via transit swaps and avoiding open
                  burning.
                </p>
              </Card>
            </ScrollReveal>

            <ScrollReveal delayMs={75}>
              <Card interactive className="h-full border-brand-200/80">
                <StatusBadge label="2. Indoor Air Quality" tone="neutral" />
                <h2 className="mt-3 font-display text-lg font-bold text-ink">
                  Measured / Modeled Indoor AQ
                </h2>
                <div className="mt-2 space-y-1 font-mono text-sm font-bold text-ink">
                  <p>
                    Measured (Sensor):{" "}
                    <span className="text-brand-700">
                      {data.summary.indoorAqImprovement.avgMeasuredPct !== null
                        ? `${data.summary.indoorAqImprovement.avgMeasuredPct}% (${data.summary.indoorAqImprovement.measuredCount})`
                        : "—"}
                    </span>
                  </p>
                  <p>
                    Modeled (HEPA CADR):{" "}
                    <span className="text-ink-muted">
                      {data.summary.indoorAqImprovement.avgModeledPct !== null
                        ? `${data.summary.indoorAqImprovement.avgModeledPct}% (${data.summary.indoorAqImprovement.modeledCount})`
                        : "—"}
                    </span>
                  </p>
                </div>
                <p className="mt-3 text-xs leading-relaxed text-ink-muted">
                  Strictly separates user-measured sensor drops from literature-modeled CADR
                  estimates.
                </p>
              </Card>
            </ScrollReveal>

            <ScrollReveal delayMs={150}>
              <Card interactive className="h-full border-cyan-200/80">
                <StatusBadge label="3. Personal Health Proxy" tone="warning" />
                <h2 className="mt-3 font-display text-lg font-bold text-ink">
                  Estimated Exposure Reduction
                </h2>
                <p className="mt-2 font-mono text-2xl font-extrabold text-brand-700">
                  {data.summary.personalExposureReduction.avoidedInhaledPm25Ug.toFixed(1)} µg PM2.5
                </p>
                <p className="mt-1 font-mono text-xs text-ink-subtle">
                  {data.summary.personalExposureReduction.exposureHoursProtected.toFixed(1)}{" "}
                  protected hours logged
                </p>
                <p className="mt-3 text-xs leading-relaxed text-ink-muted">
                  Estimated fine particulate mass you avoided inhaling via filtration, N95, or
                  indoor exercise swaps.
                </p>
              </Card>
            </ScrollReveal>
          </div>

          {/* Action Logger + Chart */}
          <div className="grid gap-5 lg:grid-cols-12">
            <ScrollReveal className="lg:col-span-5">
              <Card className="h-full">
                <h2 className="flex items-center gap-2 font-display text-base font-bold text-ink">
                  <PlusCircle className="h-5 w-5 text-brand-600" />
                  Log a Protective or Low-Emission Action
                </h2>
                <form onSubmit={(e) => void handleLogSubmit(e)} className="mt-4 space-y-3.5">
                  <label className="block text-sm">
                    <span className="font-semibold text-ink">Action Type</span>
                    <select
                      value={actionType}
                      onChange={(e) => handleActionChange(e.target.value as ActionType)}
                      className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm"
                    >
                      {ACTION_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="block text-sm">
                    <span className="font-semibold text-ink">{selectedMeta.unitLabel}</span>
                    <input
                      type="number"
                      min={0.5}
                      max={1000}
                      step="0.5"
                      value={quantity}
                      onChange={(e) => setQuantity(Math.max(0.5, Number(e.target.value) || 1))}
                      className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm"
                    />
                  </label>

                  {actionType === "measured_indoor_sensor" && (
                    <div className="grid grid-cols-2 gap-3 rounded-xl border border-brand-200 bg-brand-50/50 p-3">
                      <label className="block text-xs">
                        <span className="font-semibold text-ink">PM2.5 Before (µg/m³)</span>
                        <input
                          type="number"
                          min={1}
                          max={1500}
                          value={measuredBefore}
                          onChange={(e) => setMeasuredBefore(Math.max(1, Number(e.target.value) || 1))}
                          className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-sm"
                        />
                      </label>
                      <label className="block text-xs">
                        <span className="font-semibold text-ink">PM2.5 After (µg/m³)</span>
                        <input
                          type="number"
                          min={0}
                          max={1500}
                          value={measuredAfter}
                          onChange={(e) => setMeasuredAfter(Math.max(0, Number(e.target.value) || 0))}
                          className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-sm"
                        />
                      </label>
                    </div>
                  )}

                  <label className="block text-sm">
                    <span className="font-semibold text-ink">Notes (optional)</span>
                    <input
                      type="text"
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="e.g., Morning college trip via Metro"
                      className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm"
                    />
                  </label>

                  <button type="submit" disabled={submitting} className="btn-3d-primary w-full">
                    {submitting ? "Calculating & Saving..." : "Log Action & Compute Impact"}
                  </button>
                </form>
              </Card>
            </ScrollReveal>

            <ScrollReveal delayMs={80} className="lg:col-span-7">
              {data.logs.length === 0 ? (
                <EmptyState
                  title="No Logged Actions Yet"
                  description="Log your first commute swap, HEPA session, or avoided open burning on the left to compute separated emissions and personal exposure reductions."
                  icon={<BarChart3 className="h-8 w-8 text-brand-600" aria-hidden="true" />}
                />
              ) : (
                <Card className="h-full space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="font-display text-base font-bold text-ink">
                      Recent Logged Impact Breakdown
                    </h2>
                    <span className="text-xs font-medium text-ink-subtle">
                      {data.summary.totalActions} logged total
                    </span>
                  </div>
                  <div className="h-56 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={chartData} margin={{ top: 5, right: 10, left: -12, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                        <XAxis dataKey="name" tick={{ fontSize: 10, fill: "#5F718A" }} />
                        <YAxis tick={{ fontSize: 11, fill: "#5F718A" }} />
                        <Tooltip contentStyle={{ borderRadius: "12px", fontSize: "12px" }} />
                        <Bar dataKey="co2eKg" name="CO₂e Avoided (kg)" fill="#059669" radius={[6, 6, 0, 0]} />
                        <Bar
                          dataKey="exposure10Ug"
                          name="Avoided PM2.5 (×10 µg)"
                          fill="#0284C7"
                          radius={[6, 6, 0, 0]}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>

                  {/* Action History List */}
                  <ul className="max-h-56 space-y-2 overflow-y-auto pr-1">
                    {data.logs.map((log) => (
                      <li
                        key={log._id}
                        className="flex items-start justify-between gap-2 rounded-xl border border-slate-200/80 bg-canvas/70 p-3 text-xs"
                      >
                        <div>
                          <p className="font-bold text-ink">
                            {log.label} ({log.quantity} {log.unit})
                          </p>
                          <p className="mt-0.5 text-ink-muted">
                            CO₂e: {log.calculatedImpact.emissionsAvoided.co2eKg} kg • Exposure:{" "}
                            {log.calculatedImpact.personalExposureReduction.avoidedInhaledPm25Ug} µg
                            {log.calculatedImpact.indoorAqImprovement.estimatedPctReduction !== null
                              ? ` • Indoor: ${log.calculatedImpact.indoorAqImprovement.estimatedPctReduction}% (${
                                  log.calculatedImpact.indoorAqImprovement.isMeasured
                                    ? "Measured"
                                    : "Modeled"
                                })`
                              : ""}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => void handleDelete(log._id)}
                          aria-label={`Delete ${log.label}`}
                          className="rounded-lg p-1.5 text-rose-700 hover:bg-rose-100"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </li>
                    ))}
                  </ul>
                </Card>
              )}
            </ScrollReveal>
          </div>

          {/* Expandable Transparent Assumptions & City-AQI Guardrail */}
          <Card>
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div className="flex items-start gap-2.5">
                <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-emeraldAir-600" />
                <div>
                  <h2 className="font-display text-base font-bold text-ink">
                    Calculation Assumptions & City-AQI Honesty Guardrail
                  </h2>
                  <p className="mt-0.5 text-xs text-ink-muted">{data.honestyGuardrail}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowAssumptions((s) => !s)}
                className="btn-3d-secondary shrink-0 !px-3.5 !py-2 !text-xs"
              >
                {showAssumptions ? "Hide Emission Factors" : "View Emission Factors"}
                {showAssumptions ? (
                  <ChevronUp className="h-4 w-4" />
                ) : (
                  <ChevronDown className="h-4 w-4" />
                )}
              </button>
            </div>

            {showAssumptions && (
              <div className="mt-4 overflow-x-auto border-t border-slate-200/80 pt-4">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 text-ink-subtle">
                      <th className="pb-2 pr-4 font-bold">Factor / Activity</th>
                      <th className="pb-2 pr-4 font-bold">CO₂e / PM2.5 / Unit</th>
                      <th className="pb-2 font-bold">Basis / Source</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-ink-muted">
                    {factors.map((row) => (
                      <tr key={row.id}>
                        <td className="py-2 pr-4 font-semibold text-ink">{row.label}</td>
                        <td className="py-2 pr-4 font-mono">
                          {row.co2eKgPerUnit} kg CO₂e • {row.pm25GramsPerUnit} g PM2.5 / {row.unit}
                        </td>
                        <td className="py-2">{row.source}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        </>
      )}
    </div>
  );
}
