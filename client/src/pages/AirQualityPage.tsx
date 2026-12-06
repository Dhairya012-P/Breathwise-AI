import { Info, LocateFixed, Search, ThermometerSun, TrendingUp, Wind } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Card } from "../components/ui/Card";
import { EmptyState } from "../components/ui/EmptyState";
import { PageHeader } from "../components/ui/PageHeader";
import { ScrollReveal } from "../components/ui/ScrollReveal";
import { StatusBadge } from "../components/ui/StatusBadge";
import { useAppDraft } from "../context/AppDraftContext";

const EPA_BANDS = [
  {
    range: "0–50",
    level: "Good",
    color: "bg-emerald-500",
    guidance: "Low risk; normal outdoor exercise and window ventilation are generally safe.",
  },
  {
    range: "51–100",
    level: "Moderate",
    color: "bg-amber-400",
    guidance: "Unusually sensitive individuals should monitor symptoms during prolonged exertion.",
  },
  {
    range: "101–150",
    level: "Unhealthy for Sensitive Groups",
    color: "bg-orange-500",
    guidance: "Children, elderly adults, and respiratory-sensitive people should limit heavy outdoor effort.",
  },
  {
    range: "151–200",
    level: "Unhealthy",
    color: "bg-red-600",
    guidance: "Everyone may begin experiencing effects; shift vigorous exercise indoors.",
  },
  {
    range: "201–300",
    level: "Very Unhealthy",
    color: "bg-purple-700",
    guidance: "Severe winter smog alert: avoid outdoor exertion, seal drafts, run HEPA filtration.",
  },
  {
    range: "301+",
    level: "Hazardous",
    color: "bg-rose-950",
    guidance: "Emergency-level air pollution: stay indoors, use N95/FFP2 masks if travel is unavoidable.",
  },
];

export default function AirQualityPage() {
  const { profile, saveProfile } = useAppDraft();
  const [query, setQuery] = useState(profile.location.name);
  const [notice, setNotice] = useState<string | null>(null);

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) {
      setNotice("Enter a city or locality name to update your active draft location.");
      return;
    }
    saveProfile({
      ...profile,
      location: { ...profile.location, name: trimmed },
    });
    setNotice(
      `Location draft updated to "${trimmed}". Live Open-Meteo geocoding, AQI, PM2.5/PM10, and weather trends connect in Phase 3.`
    );
  };

  const handleGeolocationCheck = () => {
    setNotice(
      "Manual search works without GPS. Browser geolocation + coordinate lookup via Open-Meteo will be activated in Phase 3."
    );
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Module 1 — Air Quality Intelligence"
        title="Local Air Quality & Winter Smog Context"
        description="Inspect PM2.5, PM10, weather dispersion, and 24-hour trends with verified provider provenance."
        actions={<StatusBadge label="Open-Meteo Connects in Phase 3" tone="warning" />}
      />

      {/* Location Search & Permission-Denial Safe Controls */}
      <Card>
        <form onSubmit={handleSearch} className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-ink-subtle" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search city or neighborhood (e.g., New Delhi, Lahore, London)..."
              aria-label="Search city or neighborhood"
              className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm shadow-xs focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200"
            />
          </div>
          <button type="submit" className="btn-3d-primary shrink-0">
            Set Location
          </button>
          <button
            type="button"
            onClick={handleGeolocationCheck}
            className="btn-3d-secondary shrink-0"
          >
            <LocateFixed className="h-4 w-4 text-brand-600" aria-hidden="true" />
            Use My Location
          </button>
        </form>

        {notice && (
          <div className="mt-3 flex items-start gap-2 rounded-xl border border-brand-200 bg-brand-50/70 px-3.5 py-2.5 text-xs font-medium text-brand-900">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-brand-700" aria-hidden="true" />
            <span>{notice}</span>
          </div>
        )}
      </Card>

      {/* Telemetry & Weather Slots */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { icon: Wind, title: "US EPA AQI", value: "—", subtitle: "Provider: Pending Phase 3" },
          { icon: Wind, title: "PM2.5 (µg/m³)", value: "—", subtitle: "Fine inhalable particles" },
          { icon: Wind, title: "PM10 (µg/m³)", value: "—", subtitle: "Coarse road/construction dust" },
          {
            icon: ThermometerSun,
            title: "Wind & Inversion",
            value: "—",
            subtitle: "Stagnation risk computed live",
          },
        ].map(({ icon: Icon, title, value, subtitle }, idx) => (
          <ScrollReveal key={title} delayMs={idx * 65}>
            <Card interactive>
              <div className="flex items-center justify-between text-ink-subtle">
                <span className="text-xs font-bold uppercase tracking-wider">{title}</span>
                <Icon className="h-4 w-4 text-brand-600" aria-hidden="true" />
              </div>
              <p className="mt-3 font-mono text-2xl font-bold text-ink">{value}</p>
              <p className="mt-1 text-xs text-ink-subtle">{subtitle}</p>
            </Card>
          </ScrollReveal>
        ))}
      </div>

      {/* 24-Hour Trend Chart Ready Container */}
      <ScrollReveal>
        <EmptyState
          title="24–48 Hour PM2.5 & PM10 Trend Chart (Phase 3)"
          description="Once Open-Meteo telemetry is wired in Phase 3, this Recharts visualization will plot hourly PM2.5/PM10 levels and highlight safer daytime dispersion windows."
          icon={<TrendingUp className="h-8 w-8 text-brand-600" aria-hidden="true" />}
        />
      </ScrollReveal>

      {/* Plain-Language Pollutant & EPA Scale Reference */}
      <ScrollReveal delayMs={80}>
        <Card>
          <h2 className="font-display text-lg font-bold text-ink">
            Understanding AQI, PM2.5, PM10 & Winter Smog
          </h2>
          <p className="mt-1 text-sm text-ink-muted">
            <strong>PM2.5</strong> are particles ≤ 2.5 micrometers wide that penetrate deep into
            lungs and bloodstream (vehicle exhaust, biomass burning, cooking smoke).{" "}
            <strong>PM10</strong> includes larger dust and soot particles. During winter nights and
            early mornings, cool surface air traps pollutants under warmer air above (a{" "}
            <em>temperature inversion</em>), causing AQI spikes even before rush hour.
          </p>

          <div className="mt-5 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {EPA_BANDS.map((band) => (
              <div
                key={band.level}
                className="rounded-xl border border-slate-200/80 bg-canvas/70 p-3.5"
              >
                <div className="flex items-center gap-2">
                  <span className={`h-3 w-3 rounded-full ${band.color}`} aria-hidden="true" />
                  <span className="font-mono text-xs font-bold text-ink">{band.range}</span>
                  <span className="text-xs font-bold text-ink">{band.level}</span>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-ink-muted">{band.guidance}</p>
              </div>
            ))}
          </div>
        </Card>
      </ScrollReveal>
    </div>
  );
}
