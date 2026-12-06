import { BarChart3, ChevronDown, ChevronUp, Info, PlusCircle, ShieldCheck } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Card } from "../components/ui/Card";
import { EmptyState } from "../components/ui/EmptyState";
import { PageHeader } from "../components/ui/PageHeader";
import { ScrollReveal } from "../components/ui/ScrollReveal";
import { StatusBadge } from "../components/ui/StatusBadge";

const ASSUMPTION_FACTORS = [
  { metric: "Solo Petrol Car (Baseline)", factor: "0.171 kg CO₂e/km • 0.025 g PM2.5/km", source: "DEFRA / EPA transport averages" },
  { metric: "Electric Metro / Rail", factor: "0.035 kg CO₂e/km • 0.002 g PM2.5/km", source: "Grid-weighted urban transit average" },
  { metric: "Public Bus", factor: "0.089 kg CO₂e/km • 0.009 g PM2.5/km", source: "Per-passenger occupancy average" },
  { metric: "Avoided Open Waste Burning", factor: "~1.4 kg CO₂e/kg • ~8.0 g PM2.5/kg dry waste", source: "EPA AP-42 / IPCC open-burning range" },
  { metric: "HEPA Filtration (Modeled)", factor: "40–60% steady-state room PM2.5 reduction", source: "Assumes closed room & matched CADR" },
  { metric: "Personal Inhaled Exposure", factor: "ΔC (µg/m³) × Ventilation (0.54–1.2 m³/h) × hours", source: "EPA Exposure Factors Handbook" },
];

export default function ImpactPage() {
  const [showAssumptions, setShowAssumptions] = useState(false);
  const [actionType, setActionType] = useState("car_to_metro");
  const [distanceKm, setDistanceKm] = useState(12);
  const [previewNotice, setPreviewNotice] = useState<string | null>(null);

  const handleLogPreview = (e: FormEvent) => {
    e.preventDefault();
    setPreviewNotice(
      `Action draft prepared (${actionType.replace(/_/g, " ")}, ${distanceKm} units). Persistent MongoDB logging and verified calculation history activate in Phase 7.`
    );
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Module 6 — Transparent Impact Calculator"
        title="Direct Environmental & Exposure Impact"
        description="Tracks the real difference of your choices while strictly separating avoided emissions, indoor air improvements, and personal exposure reduction."
        actions={<StatusBadge label="Calculation Engine Connects in Phase 7" tone="warning" />}
      />

      {/* 3 Strictly Separated Impact Panels */}
      <div className="grid gap-4 lg:grid-cols-3">
        <ScrollReveal delayMs={0}>
          <Card interactive className="h-full border-emerald-200/80">
            <StatusBadge label="1. Environmental Emissions" tone="good" />
            <h2 className="mt-3 font-display text-lg font-bold text-ink">
              Estimated Emissions Reduction
            </h2>
            <p className="mt-2 font-mono text-2xl font-bold text-ink">0.00 kg CO₂e</p>
            <p className="mt-1 font-mono text-xs text-ink-subtle">0.00 g PM2.5 avoided</p>
            <p className="mt-3 text-xs leading-relaxed text-ink-muted">
              Measures pollution prevented from entering the atmosphere through lower-emission
              commutes and avoided open burning.
            </p>
          </Card>
        </ScrollReveal>

        <ScrollReveal delayMs={75}>
          <Card interactive className="h-full border-brand-200/80">
            <StatusBadge label="2. Indoor Air Quality" tone="neutral" />
            <h2 className="mt-3 font-display text-lg font-bold text-ink">
              Measured / Modeled Indoor AQ
            </h2>
            <p className="mt-2 font-mono text-2xl font-bold text-ink">— % PM2.5</p>
            <p className="mt-1 text-xs text-ink-subtle">
              Distinguishes user-sensor measurements vs. CADR literature estimates
            </p>
            <p className="mt-3 text-xs leading-relaxed text-ink-muted">
              Tracks indoor PM2.5 reduction from HEPA filtration, vented cooking exhaust, and smart
              ventilation timing.
            </p>
          </Card>
        </ScrollReveal>

        <ScrollReveal delayMs={150}>
          <Card interactive className="h-full border-cyan-200/80">
            <StatusBadge label="3. Personal Health Proxy" tone="warning" />
            <h2 className="mt-3 font-display text-lg font-bold text-ink">
              Estimated Exposure Reduction
            </h2>
            <p className="mt-2 font-mono text-2xl font-bold text-ink">0 µg PM2.5</p>
            <p className="mt-1 text-xs text-ink-subtle">0 protected hours logged</p>
            <p className="mt-3 text-xs leading-relaxed text-ink-muted">
              Estimates fine particulate mass you avoided inhaling via N95/FFP2 masking and moving
              exertion indoors during smog spikes.
            </p>
          </Card>
        </ScrollReveal>
      </div>

      {/* Action Logger Shell + Formula Transparency */}
      <div className="grid gap-5 lg:grid-cols-12">
        <ScrollReveal className="lg:col-span-6">
          <Card className="h-full">
            <h2 className="flex items-center gap-2 font-display text-base font-bold text-ink">
              <PlusCircle className="h-5 w-5 text-brand-600" />
              Log a Low-Emission or Protective Action
            </h2>
            <form onSubmit={handleLogPreview} className="mt-4 space-y-4">
              <label className="block text-sm">
                <span className="font-semibold text-ink">Action Type</span>
                <select
                  value={actionType}
                  onChange={(e) => setActionType(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm"
                >
                  <option value="car_to_metro">Commute Swap: Solo Car → Metro / Rail</option>
                  <option value="motorcycle_to_bus">Commute Swap: Motorcycle → Bus</option>
                  <option value="avoided_open_burning">Avoided Open Leaf / Waste Burning</option>
                  <option value="hepa_runtime">Indoor HEPA Filtration Session</option>
                  <option value="indoor_workout_n95">Moved Workout Indoors / Wore N95</option>
                </select>
              </label>

              <label className="block text-sm">
                <span className="font-semibold text-ink">
                  Distance (km) / Quantity (kg) / Hours
                </span>
                <input
                  type="number"
                  min={1}
                  max={500}
                  value={distanceKm}
                  onChange={(e) => setDistanceKm(Math.max(1, Number(e.target.value) || 1))}
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm"
                />
              </label>

              <button type="submit" className="btn-3d-primary w-full sm:w-auto">
                Preview Action Entry
              </button>
            </form>

            {previewNotice && (
              <div className="mt-4 flex items-start gap-2 rounded-xl border border-brand-200 bg-brand-50/70 p-3 text-xs font-medium text-brand-900">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-brand-700" />
                <span>{previewNotice}</span>
              </div>
            )}
          </Card>
        </ScrollReveal>

        <ScrollReveal delayMs={80} className="lg:col-span-6">
          <EmptyState
            title="No Logged Actions Yet"
            description="Once Phase 7 connects the deterministic calculation service to MongoDB, your logged commute swaps, indoor protections, and weekly charts will appear here."
            icon={<BarChart3 className="h-8 w-8 text-brand-600" aria-hidden="true" />}
          />
        </ScrollReveal>
      </div>

      {/* Expandable Transparent Assumptions & Scientific Honesty Guardrail */}
      <Card>
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div className="flex items-start gap-2.5">
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-emeraldAir-600" />
            <div>
              <h2 className="font-display text-base font-bold text-ink">
                Calculation Assumptions & City-AQI Honesty Guardrail
              </h2>
              <p className="mt-0.5 text-xs text-ink-muted">
                Individual household actions reduce direct emissions and personal exposure—they do{" "}
                <strong>not</strong> measurably lower city-wide AQI on their own.
              </p>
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
                  <th className="pb-2 pr-4 font-bold">Value & Units</th>
                  <th className="pb-2 font-bold">Basis / Source</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-ink-muted">
                {ASSUMPTION_FACTORS.map((row) => (
                  <tr key={row.metric}>
                    <td className="py-2 pr-4 font-semibold text-ink">{row.metric}</td>
                    <td className="py-2 pr-4 font-mono">{row.factor}</td>
                    <td className="py-2">{row.source}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
