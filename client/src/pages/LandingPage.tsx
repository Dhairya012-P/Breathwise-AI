import {
  ArrowRight,
  BarChart3,
  Bot,
  CalendarClock,
  CheckCircle2,
  Home,
  Leaf,
  ShieldAlert,
  Sparkles,
  Users,
  Wind,
} from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import { Card } from "../components/ui/Card";
import { ScrollReveal } from "../components/ui/ScrollReveal";
import { StatusBadge } from "../components/ui/StatusBadge";
import { useScrollProgress } from "../hooks/useScrollTide";

const MODULES = [
  {
    icon: Wind,
    gradient: "from-sky-500 to-cyan-500",
    title: "Live Air Intelligence",
    desc: "Validated PM2.5, PM10, US AQI, winter stagnation risk, and source timestamps—never fabricated readings.",
  },
  {
    icon: Bot,
    gradient: "from-brand-600 to-indigo-600",
    title: "Personalized GenAI Advisor",
    desc: "Explains what to do, why it matters, when to act, and what assumptions apply based on your household.",
  },
  {
    icon: CalendarClock,
    gradient: "from-teal-500 to-emeraldAir-600",
    title: "Smart Daily Routine",
    desc: "Adaptive morning, midday, and evening windows for outdoor errands, exercise swaps, and ventilation.",
  },
  {
    icon: Home,
    gradient: "from-cyan-600 to-brand-700",
    title: "Indoor AQ Assistant",
    desc: "Evidence-graded actions (Strong, Conditional, Limited)—debunking houseplants myths clearly.",
  },
  {
    icon: Leaf,
    gradient: "from-emeraldAir-500 to-teal-600",
    title: "Low-Emission Swaps",
    desc: "Practical commute, energy, and zero-burning alternatives tailored to local transit accessibility.",
  },
  {
    icon: BarChart3,
    gradient: "from-blue-600 to-cyan-600",
    title: "Transparent Impact Math",
    desc: "Separates avoided emissions, indoor AQ improvement, and personal exposure with open formulas.",
  },
  {
    icon: Users,
    gradient: "from-teal-600 to-brand-700",
    title: "Community Action",
    desc: "Privacy-safe neighborhood clean-air challenges and winter smog education without social-media clutter.",
  },
];

export default function LandingPage() {
  const [selectedPersona, setSelectedPersona] = useState<"student" | "senior">("student");
  const { progress, scrollY } = useScrollProgress();

  const orbShiftY = Math.min(scrollY * 0.14, 90);
  const waveShiftX = Math.min(scrollY * 0.18, 120);

  return (
    <div className="relative min-h-screen overflow-x-hidden text-ink">
      {/* Scrolltide Top Progress Ribbon */}
      <div
        aria-hidden="true"
        className="fixed left-0 top-0 z-50 h-1 w-full bg-slate-200/40"
      >
        <div
          className="h-full bg-gradient-to-r from-brand-500 via-cyan-400 to-emeraldAir-500 transition-[width] duration-75 ease-out"
          style={{ width: `${Math.round(progress * 100)}%` }}
        />
      </div>

      {/* Scroll-Driven 3D Atmospheric Orbs */}
      <div
        aria-hidden="true"
        style={{ transform: `translate3d(0, ${orbShiftY}px, 0)` }}
        className="pointer-events-none absolute -left-24 top-16 h-80 w-80 rounded-full bg-cyan-400/20 blur-3xl transition-transform duration-150 ease-out"
      />
      <div
        aria-hidden="true"
        style={{ transform: `translate3d(0, -${orbShiftY * 0.7}px, 0)` }}
        className="pointer-events-none absolute -right-20 top-36 h-80 w-80 rounded-full bg-emerald-400/20 blur-3xl transition-transform duration-150 ease-out"
      />

      {/* Frosted Glass Header */}
      <header className="sticky top-0 z-30 border-b border-white/80 bg-white/75 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
          <Link to="/" className="group flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-brand-600 to-emeraldAir-600 text-white shadow-btn-3d transition-transform duration-300 group-hover:scale-105">
              <Wind className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="font-display text-lg font-extrabold tracking-tight text-ink">
              BreatheWise AI
            </span>
          </Link>
          <div className="flex items-center gap-2.5">
            <Link
              to="/dashboard"
              className="rounded-xl px-3.5 py-2 text-sm font-semibold text-ink-muted transition hover:bg-brand-50 hover:text-brand-800"
            >
              Open Dashboard
            </Link>
            <Link to="/onboarding" className="btn-3d-primary !px-4 !py-2">
              Get Started
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </header>

      <main className="relative z-10">
        {/* Hero Section */}
        <section className="mx-auto max-w-6xl px-4 pb-10 pt-10 sm:px-6 sm:pt-16">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <ScrollReveal direction="up" className="lg:col-span-7">
              <StatusBadge label="Severe Winter Smog & Urban Air Support" tone="good" />
              <h1 className="mt-4 font-display text-3xl font-extrabold tracking-tight text-ink sm:text-5xl sm:leading-[1.12]">
                Understand Your Air.{" "}
                <span className="bg-gradient-to-r from-brand-600 via-brand-700 to-emeraldAir-600 bg-clip-text text-transparent">
                  Protect Your Family.
                </span>{" "}
                Change Your Impact.
              </h1>
              <p className="mt-4 max-w-2xl text-base leading-relaxed text-ink-muted sm:text-lg">
                Raw AQI numbers don&apos;t tell you whether it&apos;s safe to open a window at 7 AM,
                commute by bike, or run a kitchen exhaust. BreatheWise AI translates live local air
                quality and your household setup into clear, evidence-backed daily choices.
              </p>

              <div className="mt-8 flex flex-wrap gap-3.5">
                <Link to="/onboarding" className="btn-3d-primary !px-6 !py-3">
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                  Personalize Your Household
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link to="/dashboard" className="btn-3d-secondary !px-6 !py-3">
                  Explore Workspace
                </Link>
              </div>
            </ScrollReveal>

            {/* 3D Perspective Persona Contrast Card */}
            <ScrollReveal direction="scale" delayMs={120} className="perspective-showcase lg:col-span-5">
              <Card
                className="tilt-card-3d border-brand-200/80 bg-white/95 shadow-3d-hover"
                padding="md"
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="bg-gradient-to-r from-brand-700 to-emeraldAir-600 bg-clip-text text-xs font-extrabold uppercase tracking-wider text-transparent">
                    Same City, Tailored Guidance
                  </p>
                  <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-ink-subtle">
                    Illustrative example
                  </span>
                </div>

                <div className="mt-3 grid grid-cols-2 gap-2 rounded-xl bg-slate-100/90 p-1.5 shadow-inner">
                  <button
                    type="button"
                    onClick={() => setSelectedPersona("student")}
                    className={`rounded-lg px-3 py-2 text-xs font-bold transition-all duration-200 ${
                      selectedPersona === "student"
                        ? "bg-gradient-to-r from-brand-600 to-emeraldAir-600 text-white shadow-sm"
                        : "text-ink-muted hover:text-ink"
                    }`}
                  >
                    College Commuter
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedPersona("senior")}
                    className={`rounded-lg px-3 py-2 text-xs font-bold transition-all duration-200 ${
                      selectedPersona === "senior"
                        ? "bg-gradient-to-r from-brand-600 to-emeraldAir-600 text-white shadow-sm"
                        : "text-ink-muted hover:text-ink"
                    }`}
                  >
                    Indoor Senior
                  </button>
                </div>

                <div key={selectedPersona} className="animate-fade-up mt-4 space-y-3 text-sm">
                  {selectedPersona === "student" ? (
                    <>
                      <div className="rounded-xl border border-amber-200/90 bg-gradient-to-r from-amber-50 to-orange-50/70 p-3.5 text-amber-950 shadow-xs">
                        <p className="font-bold">Profile: 12 km daily commute, evening run</p>
                        <p className="mt-0.5 text-xs font-medium text-amber-900">
                          Shared flat • No HEPA purifier • N95 mask available
                        </p>
                      </div>
                      <ul className="space-y-2.5 text-ink-muted">
                        <li className="flex items-start gap-2.5">
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />
                          <span>
                            Swap open-road motorcycle ride for metro/bus during morning inversion;
                            wear fitted N95 in transit corridors.
                          </span>
                        </li>
                        <li className="flex items-start gap-2.5">
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />
                          <span>
                            Move high-intensity outdoor run indoors when PM2.5 spikes, cutting
                            inhaled dose significantly.
                          </span>
                        </li>
                      </ul>
                    </>
                  ) : (
                    <>
                      <div className="rounded-xl border border-rose-200/90 bg-gradient-to-r from-rose-50 to-amber-50/60 p-3.5 text-rose-950 shadow-xs">
                        <p className="font-bold">Profile: Mostly indoors, 6 AM walk habit</p>
                        <p className="mt-0.5 text-xs font-medium text-rose-900">
                          Multi-gen home • 1 HEPA purifier • Sensitive lungs
                        </p>
                      </div>
                      <ul className="space-y-2.5 text-ink-muted">
                        <li className="flex items-start gap-2.5">
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />
                          <span>
                            Skip 6 AM outdoor walk (peak winter trapping); delay short airing until
                            midday dispersion window.
                          </span>
                        </li>
                        <li className="flex items-start gap-2.5">
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />
                          <span>
                            Keep HEPA purifier on continuous medium/high in bedroom and run vented
                            kitchen exhaust while cooking.
                          </span>
                        </li>
                      </ul>
                    </>
                  )}
                </div>
              </Card>
            </ScrollReveal>
          </div>
        </section>

        {/* Scrolltide Atmospheric Wave Divider */}
        <div aria-hidden="true" className="relative h-14 w-full overflow-hidden">
          <svg
            viewBox="0 0 1440 80"
            preserveAspectRatio="none"
            style={{ transform: `translate3d(-${waveShiftX}px, 0, 0)` }}
            className="h-full w-[115%] text-white/60 transition-transform duration-150 ease-out"
          >
            <path
              fill="currentColor"
              d="M0,36 C240,78 480,2 720,38 C960,74 1200,10 1440,36 L1440,80 L0,80 Z"
            />
          </svg>
        </div>

        {/* 7 Modules Scroll-Cascade Grid */}
        <section className="bg-white/60 py-14 backdrop-blur-md">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <ScrollReveal direction="up" className="max-w-2xl">
              <p className="bg-gradient-to-r from-brand-700 to-emeraldAir-600 bg-clip-text text-xs font-extrabold uppercase tracking-wider text-transparent">
                Platform Architecture
              </p>
              <h2 className="mt-1 font-display text-2xl font-extrabold text-ink sm:text-3xl">
                Seven connected modules—built for real decisions
              </h2>
            </ScrollReveal>

            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {MODULES.map(({ icon: Icon, gradient, title, desc }, idx) => (
                <ScrollReveal key={title} delayMs={idx * 75} direction="up">
                  <Card interactive padding="md" className="h-full">
                    <div
                      className={`flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br ${gradient} text-white shadow-md`}
                    >
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <h3 className="mt-4 font-display text-base font-bold text-ink">{title}</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">{desc}</p>
                  </Card>
                </ScrollReveal>
              ))}
            </div>
          </div>
        </section>

        {/* Scientific Integrity Strip */}
        <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
          <ScrollReveal direction="up" delayMs={80}>
            <Card
              interactive
              className="flex flex-col justify-between gap-4 border-brand-200/80 bg-gradient-to-r from-brand-50/90 via-white/95 to-emeraldAir-50/80 sm:flex-row sm:items-center"
            >
              <div className="flex items-start gap-3.5">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-brand-600 to-emeraldAir-600 text-white shadow-md">
                  <ShieldAlert className="h-5 w-5" aria-hidden="true" />
                </div>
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
              <Link to="/onboarding" className="btn-3d-primary shrink-0">
                Start Setup
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </Card>
          </ScrollReveal>
        </section>
      </main>
    </div>
  );
}
