import {
  Clock,
  Droplets,
  Info,
  LocateFixed,
  MapPin,
  RefreshCw,
  Search,
  ThermometerSun,
  TrendingUp,
  Wind,
} from "lucide-react";
import { useMemo, useState, type FormEvent } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { ApiClientError, searchLocations } from "../api/client";
import { Card } from "../components/ui/Card";
import { EmptyState } from "../components/ui/EmptyState";
import { ErrorBanner } from "../components/ui/ErrorBanner";
import { LoadingSpinner } from "../components/ui/LoadingSpinner";
import { PageHeader } from "../components/ui/PageHeader";
import { ScrollReveal } from "../components/ui/ScrollReveal";
import { StatusBadge } from "../components/ui/StatusBadge";
import { useAppDraft } from "../context/AppDraftContext";
import type { LocationSearchResult } from "../types/environment";
import { SEVERITY_META, STAGNATION_TONE } from "../utils/aqiMeta";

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
  const { profile, selectLocation, envReport, envLoading, envError, refreshEnvironment } =
    useAppDraft();

  const [query, setQuery] = useState(profile.location.name);
  const [searchResults, setSearchResults] = useState<LocationSearchResult[]>([]);
  const [searching, setSearching] = useState(false);
  const [searchMessage, setSearchMessage] = useState<string | null>(null);
  const [geoBusy, setGeoBusy] = useState(false);

  const handleSearch = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setSearchMessage("Enter at least 2 characters to search for a city or locality.");
      setSearchResults([]);
      return;
    }

    setSearching(true);
    setSearchMessage(null);
    try {
      const results = await searchLocations(trimmed);
      setSearchResults(results);
      if (results.length === 0) {
        setSearchMessage(`No localities matched "${trimmed}". Try a nearby major city.`);
      }
    } catch (err) {
      setSearchMessage(
        err instanceof ApiClientError ? err.message : "Failed to search locations."
      );
      setSearchResults([]);
    } finally {
      setSearching(false);
    }
  };

  const handleChooseLocation = (loc: LocationSearchResult) => {
    selectLocation({
      name: loc.name,
      country: loc.country,
      latitude: loc.latitude,
      longitude: loc.longitude,
      timezone: loc.timezone,
      permissionPreference: "manual",
    });
    setQuery(loc.name);
    setSearchResults([]);
    setSearchMessage(null);
  };

  const handleUseGeolocation = () => {
    if (!("geolocation" in navigator)) {
      setSearchMessage(
        "Browser geolocation is unavailable on this device. Use manual city search above."
      );
      return;
    }

    setGeoBusy(true);
    setSearchMessage(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setGeoBusy(false);
        selectLocation({
          name: `My Location (${pos.coords.latitude.toFixed(2)}, ${pos.coords.longitude.toFixed(2)})`,
          country: "",
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
          permissionPreference: "geolocation",
        });
      },
      (err) => {
        setGeoBusy(false);
        if (err.code === err.PERMISSION_DENIED) {
          setSearchMessage(
            "Location permission was denied. No problem—search and select your city manually above."
          );
        } else {
          setSearchMessage(
            "Could not detect GPS coordinates in time. Search and select your city manually above."
          );
        }
      },
      { timeout: 8000, maximumAge: 300000 }
    );
  };

  const chartData = useMemo(() => {
    if (!envReport) return [];
    return envReport.hourlyTrend.map((pt) => ({
      hour: pt.time.slice(11, 16),
      pm25: pt.pm25,
      pm10: pt.pm10,
      usAqi: pt.usAqi,
    }));
  }, [envReport]);

  const lowestWindow = useMemo(() => {
    const valid = chartData.filter((d) => typeof d.pm25 === "number");
    if (valid.length === 0) return null;
    return valid.reduce((best, curr) =>
      (curr.pm25 ?? Infinity) < (best.pm25 ?? Infinity) ? curr : best
    );
  }, [chartData]);

  const severityInfo = envReport
    ? SEVERITY_META[envReport.current.severity]
    : SEVERITY_META.Unavailable;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Module 1 — Air Quality Intelligence"
        title="Local Air Quality & Winter Smog Context"
        description="Live PM2.5, PM10, US AQI, weather dispersion, and 24-hour trends validated server-side from Open-Meteo."
        actions={
          envReport ? (
            <button
              type="button"
              onClick={() => void refreshEnvironment()}
              disabled={envLoading}
              className="btn-3d-secondary !px-3.5 !py-2 !text-xs"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${envLoading ? "animate-spin" : ""}`} />
              Refresh Live Data
            </button>
          ) : (
            <StatusBadge label="Select Location Below" tone="neutral" />
          )
        }
      />

      {/* Location Search & Permission-Denial Safe Controls */}
      <Card>
        <form onSubmit={(e) => void handleSearch(e)} className="flex flex-col gap-3 sm:flex-row">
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
          <button type="submit" disabled={searching} className="btn-3d-primary shrink-0">
            {searching ? "Searching..." : "Search City"}
          </button>
          <button
            type="button"
            onClick={handleUseGeolocation}
            disabled={geoBusy}
            className="btn-3d-secondary shrink-0"
          >
            <LocateFixed className="h-4 w-4 text-brand-600" aria-hidden="true" />
            {geoBusy ? "Locating..." : "Use My Location"}
          </button>
        </form>

        {searchMessage && (
          <div
            role="status"
            className="mt-3 flex items-start gap-2 rounded-xl border border-brand-200 bg-brand-50/70 px-3.5 py-2.5 text-xs font-medium text-brand-900"
          >
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-brand-700" aria-hidden="true" />
            <span>{searchMessage}</span>
          </div>
        )}

        {searchResults.length > 0 && (
          <ul
            aria-label="Matching cities"
            className="mt-3 divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white"
          >
            {searchResults.map((loc) => (
              <li key={loc.id}>
                <button
                  type="button"
                  onClick={() => handleChooseLocation(loc)}
                  className="flex w-full items-center justify-between gap-3 px-4 py-2.5 text-left text-sm transition hover:bg-brand-50/70"
                >
                  <span className="flex items-center gap-2 font-semibold text-ink">
                    <MapPin className="h-4 w-4 text-brand-600" aria-hidden="true" />
                    {loc.name}
                    {loc.admin1 ? `, ${loc.admin1}` : ""}
                    {loc.country ? ` (${loc.country})` : ""}
                  </span>
                  <span className="font-mono text-xs text-ink-subtle">
                    {loc.latitude.toFixed(2)}, {loc.longitude.toFixed(2)}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </Card>

      {/* Loading / Error / Empty / Live Telemetry States */}
      {envLoading && (
        <LoadingSpinner label="Fetching validated AQI, PM2.5, PM10, and weather from Open-Meteo..." />
      )}

      {!envLoading && envError && (
        <ErrorBanner
          title="Live environmental data unavailable"
          message={envError}
          onRetry={() => void refreshEnvironment()}
        />
      )}

      {!envLoading && !envError && !envReport && (
        <EmptyState
          title="No City Coordinates Selected Yet"
          description="Search for your city above, click Use My Location, or choose a demo city to load live Open-Meteo air-quality and weather measurements."
          icon={<MapPin className="h-8 w-8 text-brand-600" aria-hidden="true" />}
          action={
            <div className="flex flex-wrap justify-center gap-2">
              {[
                { name: "New Delhi", country: "India", lat: 28.6139, lon: 77.209, tz: "Asia/Kolkata" },
                { name: "Lahore", country: "Pakistan", lat: 31.5204, lon: 74.3587, tz: "Asia/Karachi" },
                { name: "London", country: "United Kingdom", lat: 51.5072, lon: -0.1276, tz: "Europe/London" },
              ].map((city) => (
                <button
                  key={city.name}
                  type="button"
                  onClick={() =>
                    selectLocation({
                      name: city.name,
                      country: city.country,
                      latitude: city.lat,
                      longitude: city.lon,
                      timezone: city.tz,
                      permissionPreference: "manual",
                    })
                  }
                  className="btn-3d-secondary !px-3.5 !py-2 !text-xs"
                >
                  Load {city.name}
                </button>
              ))}
            </div>
          }
        />
      )}

      {!envLoading && !envError && envReport && (
        <>
          {/* Provenance & Severity Banner */}
          <Card className="border-brand-200/80 bg-gradient-to-r from-white via-white to-brand-50/70">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-display text-xl font-extrabold text-ink">
                    {envReport.location.name}
                    {envReport.location.country ? `, ${envReport.location.country}` : ""}
                  </h2>
                  <StatusBadge label={severityInfo.label} tone={severityInfo.badgeTone} />
                  <StatusBadge
                    label={envReport.provenance.isCached ? "Cached (≤10m)" : "Live Fetch"}
                    tone="neutral"
                  />
                </div>
                <p className="mt-1.5 text-sm text-ink-muted">{severityInfo.summary}</p>
              </div>
              <div className="text-xs text-ink-subtle sm:text-right">
                <p className="font-semibold text-ink">{envReport.provenance.provider}</p>
                <p className="mt-0.5 flex items-center gap-1 sm:justify-end">
                  <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                  Obs: {envReport.provenance.observationTime ?? "N/A"} ({envReport.location.timezone})
                </p>
                <p className="mt-0.5">
                  Fetched: {new Date(envReport.provenance.fetchedAt).toLocaleTimeString()}
                </p>
              </div>
            </div>
            {envReport.provenance.groundStationNote && (
              <p className="mt-3 rounded-lg bg-brand-50 px-3 py-1.5 text-xs font-medium text-brand-900">
                {envReport.provenance.groundStationNote}
              </p>
            )}
          </Card>

          {/* Live Metric Cards */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <ScrollReveal delayMs={0}>
              <Card interactive className="h-full">
                <div className="flex items-center justify-between text-ink-subtle">
                  <span className="text-xs font-bold uppercase tracking-wider">US EPA AQI</span>
                  <Wind className="h-4 w-4 text-brand-600" aria-hidden="true" />
                </div>
                <p className={`mt-3 font-mono text-3xl font-extrabold ${severityInfo.accentClass}`}>
                  {envReport.current.aqi ?? "—"}
                </p>
                <p className="mt-1 text-xs text-ink-subtle">
                  EU AQI: {envReport.current.europeanAqi ?? "—"} • Dominant:{" "}
                  {envReport.current.dominantPollutant}
                </p>
              </Card>
            </ScrollReveal>

            <ScrollReveal delayMs={65}>
              <Card interactive className="h-full">
                <div className="flex items-center justify-between text-ink-subtle">
                  <span className="text-xs font-bold uppercase tracking-wider">PM2.5</span>
                  <Wind className="h-4 w-4 text-brand-600" aria-hidden="true" />
                </div>
                <p className="mt-3 font-mono text-3xl font-extrabold text-ink">
                  {envReport.current.pm25 !== null ? envReport.current.pm25.toFixed(1) : "—"}
                  <span className="ml-1 text-sm font-semibold text-ink-subtle">µg/m³</span>
                </p>
                <p className="mt-1 text-xs text-ink-subtle">WHO 24h guideline: 15 µg/m³</p>
              </Card>
            </ScrollReveal>

            <ScrollReveal delayMs={130}>
              <Card interactive className="h-full">
                <div className="flex items-center justify-between text-ink-subtle">
                  <span className="text-xs font-bold uppercase tracking-wider">PM10</span>
                  <Wind className="h-4 w-4 text-brand-600" aria-hidden="true" />
                </div>
                <p className="mt-3 font-mono text-3xl font-extrabold text-ink">
                  {envReport.current.pm10 !== null ? envReport.current.pm10.toFixed(1) : "—"}
                  <span className="ml-1 text-sm font-semibold text-ink-subtle">µg/m³</span>
                </p>
                <p className="mt-1 text-xs text-ink-subtle">WHO 24h guideline: 45 µg/m³</p>
              </Card>
            </ScrollReveal>

            <ScrollReveal delayMs={195}>
              <Card interactive className="h-full">
                <div className="flex items-center justify-between text-ink-subtle">
                  <span className="text-xs font-bold uppercase tracking-wider">
                    Weather & Stagnation
                  </span>
                  <ThermometerSun className="h-4 w-4 text-brand-600" aria-hidden="true" />
                </div>
                <div className="mt-2.5 flex items-baseline gap-3">
                  <span className="font-mono text-2xl font-extrabold text-ink">
                    {envReport.weather.temperatureC !== null
                      ? `${envReport.weather.temperatureC.toFixed(1)}°C`
                      : "—"}
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-ink-muted">
                    <Droplets className="h-3.5 w-3.5 text-brand-600" />
                    {envReport.weather.humidityPct ?? "—"}%
                  </span>
                </div>
                <div className="mt-2 flex items-center gap-2">
                  <StatusBadge
                    label={`Inversion Risk: ${envReport.weather.stagnationRisk}`}
                    tone={STAGNATION_TONE[envReport.weather.stagnationRisk]}
                  />
                </div>
                <p className="mt-1.5 text-[11px] leading-snug text-ink-subtle">
                  {envReport.weather.stagnationNote}
                </p>
              </Card>
            </ScrollReveal>
          </div>

          {/* 24-Hour Recharts Trend */}
          <ScrollReveal delayMs={80}>
            <Card>
              <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                <div>
                  <h2 className="flex items-center gap-2 font-display text-lg font-bold text-ink">
                    <TrendingUp className="h-5 w-5 text-brand-600" aria-hidden="true" />
                    24-Hour Particulate Trend (PM2.5 & PM10)
                  </h2>
                  <p className="mt-0.5 text-xs text-ink-muted">
                    {lowestWindow
                      ? `Lowest projected PM2.5 window in this 24h slice: ${lowestWindow.hour} (${lowestWindow.pm25?.toFixed(1)} µg/m³).`
                      : "Hourly Open-Meteo model concentrations in µg/m³."}
                  </p>
                </div>
                <span className="text-[11px] font-medium text-ink-subtle">
                  {envReport.provenance.attribution}
                </span>
              </div>

              <div className="mt-4 h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartData} margin={{ top: 10, right: 12, left: -12, bottom: 0 }}>
                    <defs>
                      <linearGradient id="pm25Fill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#0284C7" stopOpacity={0.35} />
                        <stop offset="95%" stopColor="#0284C7" stopOpacity={0.02} />
                      </linearGradient>
                      <linearGradient id="pm10Fill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10B981" stopOpacity={0.28} />
                        <stop offset="95%" stopColor="#10B981" stopOpacity={0.02} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                    <XAxis dataKey="hour" tick={{ fontSize: 11, fill: "#5F718A" }} />
                    <YAxis tick={{ fontSize: 11, fill: "#5F718A" }} unit=" µg" />
                    <Tooltip
                      contentStyle={{
                        borderRadius: "12px",
                        borderColor: "#CBD5E1",
                        fontSize: "12px",
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="pm10"
                      name="PM10 (µg/m³)"
                      stroke="#059669"
                      strokeWidth={2}
                      fill="url(#pm10Fill)"
                    />
                    <Area
                      type="monotone"
                      dataKey="pm25"
                      name="PM2.5 (µg/m³)"
                      stroke="#0284C7"
                      strokeWidth={2.5}
                      fill="url(#pm25Fill)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </Card>
          </ScrollReveal>
        </>
      )}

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
