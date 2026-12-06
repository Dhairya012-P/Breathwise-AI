import {
  ArrowRight,
  Bot,
  CalendarClock,
  CheckCircle2,
  Home,
  Leaf,
  MapPin,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Users,
  Wind,
} from "lucide-react";
import { Link } from "react-router-dom";
import { Card } from "../components/ui/Card";
import { ErrorBanner } from "../components/ui/ErrorBanner";
import { LoadingSpinner } from "../components/ui/LoadingSpinner";
import { PageHeader } from "../components/ui/PageHeader";
import { ScrollReveal } from "../components/ui/ScrollReveal";
import { StatusBadge } from "../components/ui/StatusBadge";
import { useAppDraft } from "../context/AppDraftContext";
import { SEVERITY_META, STAGNATION_TONE } from "../utils/aqiMeta";

export default function DashboardPage() {
  const {
    profile,
    profileSyncStatus,
    applyPreset,
    health,
    envReport,
    envLoading,
    envError,
    refreshEnvironment,
  } = useAppDraft();

  const vulnerableFlags = [
    profile.household.hasChildrenUnder12 ? "Children <12" : null,
    profile.household.hasElderlyOver60 ? "Adults 60+" : null,
    profile.household.hasRespiratorySensitivity ? "Respiratory sensitivity" : null,
  ].filter(Boolean) as string[];

  const quickLinks = [
    {
      to: "/air-quality",
      icon: Wind,
      gradient: "from-sky-500 to-cyan-500",
      title: "Air Quality Details",
      desc: "Inspect PM2.5, PM10, weather dispersion, and 24-hour trends.",
    },
    {
      to: "/advisor",
      icon: Bot,
      gradient: "from-brand-600 to-indigo-600",
      title: "Personalized AI Advisor",
      desc: "Structured what/why/when/benefit guidance tailored to your profile.",
    },
    {
      to: "/routine",
      icon: CalendarClock,
      gradient: "from-teal-500 to-emeraldAir-600",
      title: "Smart Daily Routine",
      desc: "Morning, midday, and evening windows for commute and ventilation.",
    },
    {
      to: "/indoor",
      icon: Home,
      gradient: "from-cyan-600 to-brand-700",
      title: "Indoor AQ Guide",
      desc: "Evidence-graded filtration, cooking exhaust, and houseplant myth checks.",
    },
    {
      to: "/sustainability",
      icon: Leaf,
      gradient: "from-emeraldAir-500 to-teal-600",
      title: "Sustainable Swaps",
      desc: "Lower-emission commute, energy, and waste-burning alternatives.",
    },
    {
      to: "/community",
      icon: Users,
      gradient: "from-blue-600 to-cyan-600",
      title: "Community Action",
      desc: "Privacy-safe neighborhood clean-air challenges and winter smog guides.",
    },
  ];

  const severityInfo = envReport
    ? SEVERITY_META[envReport.current.severity]
    : SEVERITY_META.Unavailable;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Command Overview"
        title="Household Air & Action Dashboard"
        description="Your unified view of live Open-Meteo air intelligence, household profile context, and protective daily actions."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge
              label={health?.status === "ok" ? "Backend Ready" : "Checking Backend"}
              tone={health?.status === "ok" ? "good" : "neutral"}
            />
            <Link to="/onboarding" className="btn-3d-secondary !px-3.5 !py-2 !text-xs">
              Edit Household Profile
            </Link>
          </div>
        }
      />

      {/* Top Grid: Live Telemetry + Active Household Context */}
      <div className="grid gap-5 lg:grid-cols-12">
        <ScrollReveal direction="up" className="lg:col-span-7">
          <Card className="h-full border-brand-200/80 bg-gradient-to-br from-white via-white to-brand-50/70">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-brand-600" aria-hidden="true" />
                <span className="font-display text-base font-bold text-ink">
                  {profile.location.name
                    ? `${profile.location.name}${profile.location.country ? `, ${profile.location.country}` : ""}`
                    : "No Location Selected"}
                </span>
              </div>
              {envReport ? (
                <div className="flex items-center gap-2">
                  <StatusBadge label={severityInfo.label} tone={severityInfo.badgeTone} />
                  <button
                    type="button"
                    onClick={() => void refreshEnvironment()}
                    disabled={envLoading}
                    aria-label="Refresh live air quality"
                    className="rounded-lg border border-slate-200 bg-white p-1.5 text-ink-muted hover:text-brand-700"
                  >
                    <RefreshCw className={`h-3.5 w-3.5 ${envLoading ? "animate-spin" : ""}`} />
                  </button>
                </div>
              ) : (
                <StatusBadge label="No Coordinates Set" tone="neutral" />
              )}
            </div>

            {envLoading && (
              <div className="mt-4">
                <LoadingSpinner label="Loading live Open-Meteo air quality..." />
              </div>
            )}

            {!envLoading && envError && (
              <div className="mt-4">
                <ErrorBanner
                  title="Live telemetry unavailable"
                  message={envError}
                  onRetry={() => void refreshEnvironment()}
                />
              </div>
            )}

            {!envLoading && !envError && (
              <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="rounded-xl border border-slate-200/80 bg-white/95 p-3.5 shadow-xs">
                  <p className="text-xs font-semibold text-ink-subtle">US AQI</p>
                  <p className={`mt-1 font-mono text-2xl font-extrabold ${severityInfo.accentClass}`}>
                    {envReport ? (envReport.current.aqi ?? "—") : "—"}
                  </p>
                  <p className="mt-0.5 text-[11px] text-ink-subtle">
                    {envReport ? `Dominant: ${envReport.current.dominantPollutant}` : "Select city"}
                  </p>
                </div>

                <div className="rounded-xl border border-slate-200/80 bg-white/95 p-3.5 shadow-xs">
                  <p className="text-xs font-semibold text-ink-subtle">PM2.5</p>
                  <p className="mt-1 font-mono text-2xl font-extrabold text-ink">
                    {envReport?.current.pm25 != null
                      ? `${envReport.current.pm25.toFixed(1)}`
                      : "—"}
                    <span className="ml-0.5 text-xs font-normal text-ink-subtle">µg/m³</span>
                  </p>
                  <p className="mt-0.5 text-[11px] text-ink-subtle">Fine particulates</p>
                </div>

                <div className="rounded-xl border border-slate-200/80 bg-white/95 p-3.5 shadow-xs">
                  <p className="text-xs font-semibold text-ink-subtle">PM10</p>
                  <p className="mt-1 font-mono text-2xl font-extrabold text-ink">
                    {envReport?.current.pm10 != null
                      ? `${envReport.current.pm10.toFixed(1)}`
                      : "—"}
                    <span className="ml-0.5 text-xs font-normal text-ink-subtle">µg/m³</span>
                  </p>
                  <p className="mt-0.5 text-[11px] text-ink-subtle">Coarse dust</p>
                </div>

                <div className="rounded-xl border border-slate-200/80 bg-white/95 p-3.5 shadow-xs">
                  <p className="text-xs font-semibold text-ink-subtle">Wind / Inversion</p>
                  <p className="mt-1 font-mono text-xl font-extrabold text-ink">
                    {envReport?.weather.windSpeedKmh != null
                      ? `${envReport.weather.windSpeedKmh.toFixed(1)} km/h`
                      : "—"}
                  </p>
                  <div className="mt-1">
                    {envReport ? (
                      <StatusBadge
                        label={`${envReport.weather.stagnationRisk} Risk`}
                        tone={STAGNATION_TONE[envReport.weather.stagnationRisk]}
                      />
                    ) : (
                      <span className="text-[11px] text-ink-subtle">Dispersion context</span>
                    )}
                  </div>
                </div>
              </div>
            )}

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-brand-100 bg-brand-50/70 px-4 py-3 text-xs text-brand-900">
              <span>
                {envReport
                  ? `${envReport.provenance.provider} • Updated ${new Date(envReport.provenance.fetchedAt).toLocaleTimeString()} (${envReport.provenance.isCached ? "cached" : "live"})`
                  : "Pick a city in Air Quality Details or select a demo persona on the right to load live Open-Meteo readings."}
              </span>
              <Link
                to="/air-quality"
                className="inline-flex shrink-0 items-center gap-1 font-bold text-brand-700 hover:underline"
              >
                {envReport ? "24h Trend & Details" : "Search City"}{" "}
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </Card>
        </ScrollReveal>

        <ScrollReveal direction="up" delayMs={90} className="lg:col-span-5">
          <Card className="h-full">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-base font-bold text-ink">
                Active Personalization Context
              </h2>
              <StatusBadge
                label={
                  profileSyncStatus === "synced"
                    ? "Synced to DB"
                    : profileSyncStatus === "syncing"
                      ? "Syncing..."
                      : "Local Draft"
                }
                tone={profileSyncStatus === "synced" ? "good" : "neutral"}
              />
            </div>

            <dl className="mt-4 space-y-2.5 text-sm">
              <div className="flex justify-between border-b border-slate-100 pb-2">
                <dt className="text-ink-subtle">Profile</dt>
                <dd className="font-semibold text-ink">{profile.displayName || "Guest Draft"}</dd>
              </div>
              <div className="flex justify-between border-b border-slate-100 pb-2">
                <dt className="text-ink-subtle">Role & Commute</dt>
                <dd className="font-semibold capitalize text-ink">
                  {profile.occupationType.replace("_", " ")} •{" "}
                  {profile.commute.mode.replace("_", " ")} ({profile.commute.oneWayKm} km)
                </dd>
              </div>
              <div className="flex justify-between border-b border-slate-100 pb-2">
                <dt className="text-ink-subtle">Household Size</dt>
                <dd className="font-semibold text-ink">{profile.household.totalMembers} members</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-ink-subtle">Indoor Protection</dt>
                <dd className="font-semibold text-ink">
                  {profile.equipment.hasHepaPurifier
                    ? `HEPA (${profile.equipment.purifierCount})`
                    : "No HEPA"}
                  {profile.equipment.hasN95Masks ? " • N95 Ready" : ""}
                </dd>
              </div>
            </dl>

            {vulnerableFlags.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-1.5">
                {vulnerableFlags.map((flag) => (
                  <StatusBadge key={flag} label={flag} tone="warning" />
                ))}
              </div>
            )}

            <div className="mt-4 border-t border-slate-100 pt-3">
              <p className="flex items-center gap-1.5 text-xs font-semibold text-ink-subtle">
                <Sparkles className="h-3.5 w-3.5 text-brand-600" />
                Load Demo Persona + Live City AQI:
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => applyPreset("student")}
                  className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-ink-muted hover:border-brand-400 hover:text-brand-800"
                >
                  Aarav (New Delhi)
                </button>
                <button
                  type="button"
                  onClick={() => applyPreset("senior")}
                  className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-ink-muted hover:border-brand-400 hover:text-brand-800"
                >
                  Mrs. Verma (New Delhi)
                </button>
                <button
                  type="button"
                  onClick={() => applyPreset("family")}
                  className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-ink-muted hover:border-brand-400 hover:text-brand-800"
                >
                  Sharma Family (Lahore)
                </button>
              </div>
            </div>
          </Card>
        </ScrollReveal>
      </div>

      {/* Equipment & Readiness Checklist */}
      <ScrollReveal direction="up" delayMs={120}>
        <Card padding="sm" className="bg-gradient-to-r from-emeraldAir-50/70 via-white to-brand-50/70">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div className="flex items-center gap-2.5 text-sm">
              <ShieldCheck className="h-5 w-5 shrink-0 text-emeraldAir-600" aria-hidden="true" />
              <span className="font-semibold text-ink">
                Telemetry status:{" "}
                <span className="text-emeraldAir-700">
                  {envReport
                    ? `Live Open-Meteo connected for ${envReport.location.name}`
                    : "Awaiting city selection"}
                </span>
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-3 text-xs text-ink-muted">
              <span className="inline-flex items-center gap-1">
                <CheckCircle2 className="h-3.5 w-3.5 text-emeraldAir-600" />
                Zero fake AQI data
              </span>
              <span className="inline-flex items-center gap-1">
                <CheckCircle2 className="h-3.5 w-3.5 text-emeraldAir-600" />
                Evidence-graded IAQ
              </span>
            </div>
          </div>
        </Card>
      </ScrollReveal>

      {/* Module Workspace Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {quickLinks.map(({ to, icon: Icon, gradient, title, desc }, idx) => (
          <ScrollReveal key={to} delayMs={idx * 65} direction="up">
            <Link to={to} className="block h-full">
              <Card interactive className="flex h-full flex-col justify-between">
                <div>
                  <div
                    className={`flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br ${gradient} text-white shadow-md`}
                  >
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h3 className="mt-3.5 font-display text-base font-bold text-ink">{title}</h3>
                  <p className="mt-1 text-sm text-ink-muted">{desc}</p>
                </div>
                <span className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-brand-700">
                  Open module <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </Card>
            </Link>
          </ScrollReveal>
        ))}
      </div>
    </div>
  );
}
