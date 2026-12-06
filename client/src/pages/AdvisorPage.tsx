import { Bot, Send, ShieldAlert, Sparkles } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { Card } from "../components/ui/Card";
import { PageHeader } from "../components/ui/PageHeader";
import { ScrollReveal } from "../components/ui/ScrollReveal";
import { StatusBadge } from "../components/ui/StatusBadge";
import { useAppDraft } from "../context/AppDraftContext";

const SAMPLE_QUESTIONS = [
  "Is it safe for my child or elderly parent to go outside this morning?",
  "How should I adjust my daily commute during high PM2.5 smog?",
  "When is the least risky time to ventilate our apartment today?",
];

export default function AdvisorPage() {
  const { profile } = useAppDraft();
  const [question, setQuestion] = useState("");
  const [submittedPrompt, setSubmittedPrompt] = useState<string | null>(null);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!question.trim()) return;
    setSubmittedPrompt(question.trim());
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Module 2 — Personalized GenAI Advisor"
        title="Context-Aware Environmental Advisor"
        description="Structured recommendations grounded strictly in validated local telemetry and your household profile—never fabricated numbers or unsupported health claims."
        actions={<StatusBadge label="Gemini Engine Connects in Phase 5" tone="warning" />}
      />

      <div className="grid gap-5 lg:grid-cols-12">
        {/* Profile Context Passed to AI */}
        <ScrollReveal className="lg:col-span-4">
          <Card className="h-full">
            <h2 className="font-display text-base font-bold text-ink">
              Context Sent to GenAI Engine
            </h2>
            <p className="mt-1 text-xs text-ink-subtle">
              In Phase 5, these verified attributes are injected alongside live Open-Meteo readings:
            </p>
            <ul className="mt-4 space-y-2 text-xs text-ink-muted">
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
              </li>
              <li>
                <strong className="text-ink">Equipment:</strong>{" "}
                {profile.equipment.hasHepaPurifier ? "HEPA Purifier" : "No HEPA"} •{" "}
                {profile.equipment.hasKitchenExhaust ? "Kitchen Exhaust" : "No Exhaust"}
              </li>
            </ul>
            <Link
              to="/onboarding"
              className="mt-4 inline-block text-xs font-bold text-brand-700 hover:underline"
            >
              Update profile attributes →
            </Link>
          </Card>
        </ScrollReveal>

        {/* Structured Advisor Workspace */}
        <ScrollReveal delayMs={80} className="lg:col-span-8">
          <Card className="space-y-5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-600 to-indigo-600 text-white shadow-sm">
                  <Bot className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <h2 className="font-display text-base font-bold text-ink">
                    Ask About Your Day or Household
                  </h2>
                  <p className="text-xs text-ink-subtle">
                    Multi-turn Q&A with structured What / Why / When / Limitations output
                  </p>
                </div>
              </div>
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
                placeholder="Ask a situation-specific question..."
                aria-label="Ask the environmental advisor"
                className="flex-1 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm shadow-xs focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200"
              />
              <button type="submit" className="btn-3d-primary shrink-0">
                <Send className="h-4 w-4" aria-hidden="true" />
                Ask Advisor
              </button>
            </form>

            {submittedPrompt && (
              <div className="rounded-xl border border-amber-200 bg-amber-50/80 p-4 text-sm text-amber-950">
                <p className="font-bold">Queued Prompt Preview: &ldquo;{submittedPrompt}&rdquo;</p>
                <p className="mt-1 text-xs text-amber-900">
                  Live Gemini API reasoning requires Phase 3 telemetry + Phase 5 server-side
                  structured schema validation so the assistant never invents air-quality numbers.
                </p>
              </div>
            )}

            {/* Structured Output Blueprint Preview */}
            <div className="rounded-2xl border border-dashed border-slate-300 bg-canvas/70 p-4">
              <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-brand-700">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                Structured Recommendation Output Schema (Phase 5)
              </p>
              <div className="mt-3 grid gap-2.5 text-xs sm:grid-cols-2">
                {[
                  ["What to do", "Specific action matched to your equipment & commute"],
                  ["Why it matters", "Mechanism linking PM2.5/PM10 & weather to exposure"],
                  ["When to do it", "Exact time window from hourly pollution curve"],
                  ["Expected benefit", "Qualitative & evidence-graded protection"],
                  ["Assumptions & limits", "Transparent caveats & uncertainty admission"],
                  ["Source references", "WHO 2021 AQG, US EPA, ASHRAE links"],
                ].map(([label, desc]) => (
                  <div key={label} className="rounded-lg bg-white p-2.5 shadow-xs">
                    <span className="font-bold text-ink">{label}:</span>{" "}
                    <span className="text-ink-muted">{desc}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex items-start gap-2.5 rounded-xl border border-slate-200 bg-white p-3 text-xs text-ink-muted">
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" aria-hidden="true" />
              <span>
                Safety notice: BreatheWise AI provides environmental decision support and does not
                diagnose conditions or replace a physician during respiratory distress.
              </span>
            </div>
          </Card>
        </ScrollReveal>
      </div>
    </div>
  );
}
