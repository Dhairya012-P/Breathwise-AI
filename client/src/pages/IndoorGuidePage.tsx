import { AlertCircle, CheckCircle2, HelpCircle, Home } from "lucide-react";
import { useState } from "react";
import { Card } from "../components/ui/Card";
import { PageHeader } from "../components/ui/PageHeader";
import { ScrollReveal } from "../components/ui/ScrollReveal";
import { StatusBadge } from "../components/ui/StatusBadge";
import { useAppDraft } from "../context/AppDraftContext";

type EvidenceGrade = "strong" | "conditional" | "limited";

interface IndoorAction {
  title: string;
  grade: EvidenceGrade;
  summary: string;
  limitations: string;
  source: string;
  requiresHepa?: boolean;
}

const INDOOR_ACTIONS: IndoorAction[] = [
  {
    title: "Run True HEPA Air Filtration Sized to Room CADR",
    grade: "strong",
    requiresHepa: true,
    summary:
      "Mechanical HEPA filtration captures fine PM2.5 particles effectively in bedrooms and living spaces when doors and windows remain closed.",
    limitations:
      "Effectiveness drops sharply if windows are left open or purifier CADR is undersized for room volume.",
    source: "US EPA Indoor Air Filtration Guide / ASHRAE",
  },
  {
    title: "Use Vented Kitchen Range Hood & Cover Pans While Cooking",
    grade: "strong",
    summary:
      "Frying, sautéing, and gas combustion produce rapid indoor PM2.5 and NO₂ peaks; venting outside prevents pollutant buildup.",
    limitations:
      "Recirculating charcoal hoods without outdoor ducts do not remove combustion gases or fine particles effectively.",
    source: "WHO Indoor Air Quality Guidelines",
  },
  {
    title: "Eliminate Indoor Incense, Candles & Tobacco Smoke",
    grade: "strong",
    summary:
      "Source elimination removes the highest controllable indoor PM2.5 spikes immediately at zero equipment cost.",
    limitations: "Applies only to indoor combustion sources; outdoor infiltration still needs sealing.",
    source: "WHO / US EPA",
  },
  {
    title: "Time Cross-Ventilation Only to Low-AQI Windows",
    grade: "conditional",
    summary:
      "Opening windows dilutes indoor CO₂ and cooking fumes—but ONLY when outdoor PM2.5 is lower than indoor levels.",
    limitations:
      "Opening windows during morning/night severe smog worsens indoor PM2.5 rapidly.",
    source: "ASHRAE Residential Ventilation Guidance",
  },
  {
    title: "Damp-Mop Floors & Seal Door/Window Draft Gaps",
    grade: "conditional",
    summary:
      "Reduces settled PM10 road-dust resuspension and slows outdoor smog leaking through frames.",
    limitations: "Damp mopping removes settled coarse dust, not suspended airborne PM2.5.",
    source: "US EPA Particulate Matter Control",
  },
  {
    title: "Houseplants as an Air Purifier Replacement (Myth)",
    grade: "limited",
    summary:
      "Ordinary indoor potted plants provide negligible Clean Air Delivery Rate (CADR) for PM2.5 or winter smog in real rooms.",
    limitations:
      "Do NOT rely on houseplants to clean indoor particulate pollution; use mechanical HEPA filtration and source control instead.",
    source: "Journal of Exposure Science & Environmental Epidemiology / US EPA",
  },
];

export default function IndoorGuidePage() {
  const { profile } = useAppDraft();
  const [gradeFilter, setGradeFilter] = useState<"all" | EvidenceGrade>("all");

  const filtered =
    gradeFilter === "all"
      ? INDOOR_ACTIONS
      : INDOOR_ACTIONS.filter((a) => a.grade === gradeFilter);

  const gradeBadge = (grade: EvidenceGrade) => {
    if (grade === "strong") return <StatusBadge label="Strong Evidence" tone="good" />;
    if (grade === "conditional") return <StatusBadge label="Conditional" tone="warning" />;
    return <StatusBadge label="Limited Effectiveness" tone="danger" />;
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Module 4 — Indoor Air Quality Assistant"
        title="Evidence-Graded Indoor Protection"
        description="Practical indoor hacks grouped strictly by scientific evidence—distinguishing proven interventions from conditional habits and common myths."
        actions={
          <StatusBadge
            label={profile.equipment.hasHepaPurifier ? "HEPA Equipped" : "No HEPA Logged"}
            tone={profile.equipment.hasHepaPurifier ? "good" : "neutral"}
          />
        }
      />

      <div className="flex flex-wrap gap-2">
        {(
          [
            ["all", "All Interventions"],
            ["strong", "Strong Evidence"],
            ["conditional", "Conditional"],
            ["limited", "Limited / Myths"],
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

      <div className="grid gap-4 md:grid-cols-2">
        {filtered.map((item, idx) => (
          <ScrollReveal key={item.title} delayMs={idx * 65}>
            <Card interactive className="flex h-full flex-col justify-between">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    {item.grade === "strong" ? (
                      <CheckCircle2 className="h-5 w-5 shrink-0 text-emeraldAir-600" />
                    ) : item.grade === "conditional" ? (
                      <HelpCircle className="h-5 w-5 shrink-0 text-amber-600" />
                    ) : (
                      <AlertCircle className="h-5 w-5 shrink-0 text-rose-600" />
                    )}
                    <h2 className="font-display text-base font-bold text-ink">{item.title}</h2>
                  </div>
                  {gradeBadge(item.grade)}
                </div>

                {item.requiresHepa && !profile.equipment.hasHepaPurifier && (
                  <p className="mt-2 inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-ink-muted">
                    <Home className="h-3 w-3" />
                    Note: You have not logged a HEPA purifier in your profile yet.
                  </p>
                )}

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
    </div>
  );
}
