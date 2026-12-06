import { CalendarClock, Clock, Info } from "lucide-react";
import { useState } from "react";
import { Card } from "../components/ui/Card";
import { PageHeader } from "../components/ui/PageHeader";
import { ScrollReveal } from "../components/ui/ScrollReveal";
import { StatusBadge } from "../components/ui/StatusBadge";
import { useAppDraft } from "../context/AppDraftContext";

type RoutineCategory = "all" | "outdoor" | "commute" | "ventilation" | "family";

export default function RoutinePlannerPage() {
  const { profile } = useAppDraft();
  const [filter, setFilter] = useState<RoutineCategory>("all");

  const commuteLabel =
    profile.commute.mode === "none"
      ? "No daily commute logged — prioritize indoor routine protection."
      : `Current commute mode: ${profile.commute.mode.replace("_", " ")} (${profile.commute.oneWayKm} km). Phase 6 dynamically scores transit/mask timing against hourly PM2.5.`;

  const familyNote =
    profile.household.hasChildrenUnder12 || profile.household.hasElderlyOver60
      ? "Vulnerable household members detected (children <12 or adults 60+): stricter outdoor threshold rules apply."
      : "Standard adult outdoor activity rules active; update household members in Profile Setup if needed.";

  const blocks = [
    {
      window: "Early Morning (5:30 – 9:00 AM)",
      category: "outdoor" as const,
      title: "Morning Inversion & Outdoor Activity Check",
      detail:
        "Winter temperature inversions frequently trap overnight combustion and traffic emissions near ground level. Live hourly thresholds in Phase 6 will determine whether morning outdoor exercise should shift indoors.",
    },
    {
      window: "Morning Commute Window",
      category: "commute" as const,
      title: "Lower-Emission & Lower-Exposure Transit",
      detail: commuteLabel,
    },
    {
      window: "Midday Dispersion (12:30 – 4:00 PM)",
      category: "ventilation" as const,
      title: "Targeted Home Ventilation Timing",
      detail:
        "Warming midday air often improves vertical mixing. Phase 6 compares outdoor PM2.5 vs. indoor baseline before recommending brief cross-ventilation.",
    },
    {
      window: "Evening & Household Care",
      category: "family" as const,
      title: "Family Protection & Cooking Peak",
      detail: `${familyNote} ${
        profile.equipment.hasKitchenExhaust
          ? "Run your kitchen exhaust fan while cooking to vent indoor PM2.5 spikes."
          : "Use lids and cross-draft away from living areas while cooking since no vented exhaust is configured."
      }`,
    },
  ];

  const filtered = filter === "all" ? blocks : blocks.filter((b) => b.category === filter);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Module 3 — Smart Daily Routine Planner"
        title="Adaptive Daily Schedule"
        description="Time-windowed recommendations for outdoor activity, commuting, ventilation, and family protection that adapt to your profile and live air quality."
        actions={<StatusBadge label="Dynamic AQI Rules Connect in Phase 6" tone="warning" />}
      />

      <div className="flex flex-wrap gap-2">
        {(
          [
            ["all", "All Blocks"],
            ["outdoor", "Outdoor Windows"],
            ["commute", "Commuting"],
            ["ventilation", "Ventilation"],
            ["family", "Family & Cooking"],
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
        {filtered.map((block, idx) => (
          <ScrollReveal key={block.title} delayMs={idx * 70}>
            <Card interactive className="h-full">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-700">
                  <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                  {block.window}
                </span>
                <CalendarClock className="h-4 w-4 text-ink-subtle" aria-hidden="true" />
              </div>
              <h2 className="mt-2.5 font-display text-base font-bold text-ink">{block.title}</h2>
              <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">{block.detail}</p>
            </Card>
          </ScrollReveal>
        ))}
      </div>

      <Card padding="sm" className="border-brand-200 bg-brand-50/60">
        <p className="flex items-center gap-2 text-xs font-medium text-brand-900">
          <Info className="h-4 w-4 shrink-0 text-brand-700" aria-hidden="true" />
          Notice: Static routines are never enough during winter smog—once Phases 3 and 6 connect,
          each block updates automatically whenever hourly PM2.5 or weather shifts.
        </p>
      </Card>
    </div>
  );
}
