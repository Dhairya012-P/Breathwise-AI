import { ArrowRight, Bike, Bus, Flame, Leaf, ShieldAlert, Zap } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import { Card } from "../components/ui/Card";
import { PageHeader } from "../components/ui/PageHeader";
import { ScrollReveal } from "../components/ui/ScrollReveal";
import { StatusBadge } from "../components/ui/StatusBadge";
import { useAppDraft } from "../context/AppDraftContext";

type SwapCategory = "all" | "commute" | "energy" | "waste";

interface AlternativeItem {
  category: Exclude<SwapCategory, "all">;
  icon: typeof Bus;
  title: string;
  accessibilityNote: string;
  description: string;
  aqiGuardrail?: string;
}

const ALTERNATIVES: AlternativeItem[] = [
  {
    category: "commute",
    icon: Bus,
    title: "Shift Solo Vehicle Trips to Metro, Rail, or Public Bus",
    accessibilityNote: "High urban impact • Recommended when transit stops are accessible",
    description:
      "Replacing solo petrol/diesel car or motorcycle commutes cuts tailpipe PM2.5 and NOₓ emissions per passenger-kilometer while keeping you inside enclosed transit corridors.",
  },
  {
    category: "commute",
    icon: Bike,
    title: "Shared Carpooling & Conditional Active Travel",
    accessibilityNote: "Requires AQI safety check before cycling or brisk walking",
    description:
      "When metro/rail is unavailable, 2–3 person carpooling halves per-person trip emissions. Reserve outdoor cycling/walking for Good or Moderate AQI windows.",
    aqiGuardrail:
      "Guardrail: Never treat unmasked cycling in Very Unhealthy/Hazardous winter smog as a low-risk commute.",
  },
  {
    category: "energy",
    icon: Zap,
    title: "Transition Toward Electric / Induction Cooking & Efficient Heating",
    accessibilityNote: "Eliminates indoor NO₂ & combustion smoke spikes",
    description:
      "Pairing electric induction cooking with off-peak appliance scheduling reduces both household indoor pollution and local backup-generator demand.",
  },
  {
    category: "waste",
    icon: Flame,
    title: "Avoid Open Leaf, Trash & Biomass Burning",
    accessibilityNote: "Zero cost • Critical winter smog prevention",
    description:
      "Open burning of dry leaves, plastics, or solid waste releases intense local PM2.5 plumes right at breathing height during stagnant winter evenings. Compost green waste or use municipal collection.",
  },
];

export default function SustainabilityPage() {
  const { profile } = useAppDraft();
  const [category, setCategory] = useState<SwapCategory>("all");

  const hasNoMetroConstraint = profile.constraints.includes("no_metro_access");
  const filtered =
    category === "all"
      ? ALTERNATIVES
      : ALTERNATIVES.filter((item) => item.category === category);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Module 5 — Sustainability & Low-Emission Alternatives"
        title="Practical Low-Emission Swaps"
        description="Localized alternatives for commuting, household energy, and waste disposal—respecting your accessibility constraints and air-quality health guardrails."
        actions={
          <Link to="/impact" className="btn-3d-primary !px-4 !py-2 !text-xs">
            Calculate Action Impact <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        }
      />

      {hasNoMetroConstraint && (
        <Card padding="sm" className="border-amber-200 bg-amber-50/80">
          <p className="text-xs font-semibold text-amber-950">
            Accessibility filter active: Your profile notes limited metro/rail access—prioritizing
            carpooling, bus routes, energy habits, and zero-burn practices.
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

      <div className="grid gap-4 md:grid-cols-2">
        {filtered.map((item, idx) => {
          const Icon = item.icon;
          return (
            <ScrollReveal key={item.title} delayMs={idx * 70}>
              <Card interactive className="flex h-full flex-col justify-between">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-emeraldAir-500 to-brand-600 text-white shadow-sm">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <StatusBadge label={item.category} tone="neutral" />
                  </div>
                  <h2 className="mt-3.5 font-display text-base font-bold text-ink">{item.title}</h2>
                  <p className="mt-1 text-xs font-semibold text-brand-700">
                    {item.accessibilityNote}
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-ink-muted">{item.description}</p>
                  {item.aqiGuardrail && (
                    <div className="mt-3 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50/70 p-2.5 text-xs text-amber-950">
                      <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
                      <span>{item.aqiGuardrail}</span>
                    </div>
                  )}
                </div>
                <div className="mt-4 border-t border-slate-100 pt-3 text-xs text-ink-subtle">
                  <span className="inline-flex items-center gap-1 font-medium">
                    <Leaf className="h-3.5 w-3.5 text-emeraldAir-600" />
                    Current profile commute: {profile.commute.mode.replace("_", " ")} (
                    {profile.commute.oneWayKm} km)
                  </span>
                </div>
              </Card>
            </ScrollReveal>
          );
        })}
      </div>
    </div>
  );
}
