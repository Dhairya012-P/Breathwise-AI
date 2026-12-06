import {
  ArrowRight,
  BarChart3,
  Bot,
  CalendarClock,
  CheckCircle2,
  Home,
  Leaf,
  ShieldAlert,
  Users,
  Wind,
} from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import { Card } from "../components/ui/Card";
import { StatusBadge } from "../components/ui/StatusBadge";

const MODULES = [
  {
    icon: Wind,
    title: "Live Air Intelligence",
    desc: "Validated PM2.5, PM10, US AQI, winter stagnation risk, and source timestamps—never fabricated readings.",
  },
  {
    icon: Bot,
    title: "Personalized GenAI Advisor",
    desc: "Explains what to do, why it matters, when to act, and what assumptions apply based on your household.",
  },
  {
    icon: CalendarClock,
    title: "Smart Daily Routine",
    desc: "Adaptive morning, midday, and evening windows for outdoor errands, exercise swaps, and ventilation.",
  },
  {
    icon: Home,
    title: "Indoor AQ Assistant",
    desc: "Evidence-graded actions (Strong, Conditional, Limited)—debunking houseplants myths clearly.",
  },
  {
    icon: Leaf,
    title: "Low-Emission Swaps",
    desc: "Practical commute, energy, and zero-burning alternatives tailored to local transit accessibility.",
  },
  {
    icon: BarChart3,
    title: "Transparent Impact Math",
    desc: "Separates avoided emissions, indoor AQ improvement, and personal exposure with open formulas.",
  },
  {
    icon: Users,
    title: "Community Action",
    desc: "Privacy-safe neighborhood clean-air challenges and winter smog education without social-media clutter.",
  },
];

export default function LandingPage() {
  const [selectedPersona, setSelectedPersona] = useState<"student" | "senior">("student");

  return (
    <div className="min-h-screen bg-canvas text-ink">
      {/* Editorial Top Bar */}
      <header className="border-b border-slate-200/80 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
          <Link to="/" className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-700 text-white">
              <Wind className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="font-display text-lg font-bold tracking-tight text-ink">
              BreatheWise AI
            </span>
          </Link>
          <div className="flex items-center gap-3">
            <Link
              to="/dashboard"
              className="rounded-lg px-3 py-2 text-sm font-medium text-ink-muted hover:bg-slate-100 hover:text-ink"
            >
              Open Dashboard
            </Link>
            <Link
              to="/onboarding"
              className="inline-flex items-center gap-1.5 rounded-xl bg-brand-700 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-800"
            >
              Get Started
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </header>

      <main>
        {/* Hero Section */}
        <section className="mx-auto max-w-6xl px-4 pb-12 pt-10 sm:px-6 sm:pt-16">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <StatusBadge label="Severe Winter Smog & Urban Air Support" tone="good" />
              <h1 className="mt-4 font-display text-3xl font-extrabold tracking-tight text-ink sm:text-5xl">
                Understand Your Air.{" "}
                <span className="text-brand-700">Protect Your Family.</span> Change Your Impact.
              </h1>
              <p className="mt-4 max-w-2xl text-base leading-relaxed text-ink-muted sm:text-lg">
                Raw AQI numbers don&apos;t tell you whether it&apos;s safe to open a window at 7 AM,
                commute by bike, or run a kitchen exhaust. BreatheWise AI translates live local air
                quality and your household setup into clear, evidence-backed daily choices.
              </p>

              <div className="mt-7 flex flex-wrap gap-3">
                <Link
                  to="/onboarding"
                  className="inline-flex items-center gap-2 rounded-xl bg-brand-700 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-800"
                >
                  Personalize Your Household
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  to="/dashboard"
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-ink transition hover:bg-slate-50"
                >
                  Explore Workspace
                </Link>
              </div>
            </div>

            {/* Interactive Persona Contrast Preview */}
            <div className="lg:col-span-5">
              <Card className="border-brand-200/70 bg-white" padding="md">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-semibold uppercase tracking-wider text-brand-700">
                    Same City, Tailored Guidance
                  </p>
                  <span className="text-xs text-ink-subtle">Illustrative example</span>
                </div>

                <div className="mt-3 grid grid-cols-2 gap-2 rounded-xl bg-canvas p-1">
                  <button
                    type="button"
                    onClick={() => setSelectedPersona("student")}
                    className={`rounded-lg px-3 py-2 text-xs font-semibold transition ${
                      selectedPersona === "student"
                        ? "bg-white text-brand-800 shadow-sm"
                        : "text-ink-muted hover:text-ink"
                    }`}
                  >
                    College Commuter
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedPersona("senior")}
                    className={`rounded-lg px-3 py-2 text-xs font-semibold transition ${
                      selectedPersona === "senior"
                        ? "bg-white text-brand-800 shadow-sm"
                        : "text-ink-muted hover:text-ink"
                    }`}
                  >
                    Indoor Senior
                  </button>
                </div>

                {selectedPersona === "student" ? (
                  <div className="mt-4 space-y-3 text-sm">
                    <div className="rounded-xl bg-amber-50/70 p-3 text-amber-950">
                      <p className="font-semibold">Profile: 12 km daily commute, evening run</p>
                      <p className="mt-0.5 text-xs text-amber-900">
                        Shared flat • No HEPA purifier • N95 mask available
                      </p>
                    </div>
                    <ul className="space-y-2 text-ink-muted">
                      <li className="flex items-start gap-2">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand-700" />
                        <span>
                          Swap open-road motorcycle ride for metro/bus during morning inversion; wear
                          fitted N95 in transit corridors.
                        </span>
                      </li>
                      <li className="flex items-start gap-2">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand-700" />
                        <span>
                          Move high-intensity outdoor run indoors when PM2.5 spikes, cutting inhaled
                          dose significantly.
                        </span>
                      </li>
                    </ul>
                  </div>
                ) : (
                  <div className="mt-4 space-y-3 text-sm">
                    <div className="rounded-xl bg-rose-50/80 p-3 text-rose-950">
                      <p className="font-semibold">Profile: Mostly indoors, 6 AM walk habit</p>
                      <p className="mt-0.5 text-xs text-rose-900">
                        Multi-gen home • 1 HEPA purifier • Sensitive lungs
                      </p>
                    </div>
                    <ul className="space-y-2 text-ink-muted">
                      <li className="flex items-start gap-2">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand-700" />
                        <span>
                          Skip 6 AM outdoor walk (peak winter trapping); delay short airing until
                          midday dispersion window.
                        </span>
                      </li>
                      <li className="flex items-start gap-2">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand-700" />
                        <span>
                          Keep HEPA purifier on continuous medium/high in bedroom and run vented
                          kitchen exhaust while cooking.
                        </span>
                      </li>
                    </ul>
                  </div>
                )}
              </Card>
            </div>
          </div>
        </section>

        {/* 7 Modules Grid */}
        <section className="border-t border-slate-200/80 bg-white py-12">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-wider text-brand-700">
                Platform Architecture
              </p>
              <h2 className="mt-1 font-display text-2xl font-bold text-ink sm:text-3xl">
                Seven connected modules—built for real decisions
              </h2>
            </div>

            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {MODULES.map(({ icon: Icon, title, desc }) => (
                <div
                  key={title}
                  className="rounded-2xl border border-slate-200/90 bg-canvas/60 p-5 transition hover:border-brand-200 hover:bg-white"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h3 className="mt-3 font-display text-base font-bold text-ink">{title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">{desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Scientific Integrity Strip */}
        <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
          <Card className="flex flex-col justify-between gap-4 border-brand-200 bg-brand-50/50 sm:flex-row sm:items-center">
            <div className="flex items-start gap-3">
              <ShieldAlert className="mt-0.5 h-6 w-6 shrink-0 text-brand-700" aria-hidden="true" />
              <div>
                <h2 className="font-display text-base font-bold text-ink">
                  Built on Scientific Honesty & Privacy
                </h2>
                <p className="mt-1 text-sm text-ink-muted">
                  Zero synthetic AQI readings, explicit separation of emissions vs. personal
                  exposure, and full control to export or delete your profile.
                </p>
              </div>
            </div>
            <Link
              to="/onboarding"
              className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-brand-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-800"
            >
              Start Setup
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </Card>
        </section>
      </main>
    </div>
  );
}
