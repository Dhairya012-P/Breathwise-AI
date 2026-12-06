import { env } from "../config/env.js";
import { AppError } from "../middleware/errorHandler.js";
import { EnvironmentalSnapshotModel } from "../models/EnvironmentalSnapshot.js";
import {
  openMeteoAirQualitySchema,
  openMeteoGeocodingSchema,
  openMeteoWeatherSchema,
  type AqiSeverity,
  type NormalizedEnvironmentalReport,
  type NormalizedLocationResult,
  type StagnationRisk,
} from "../schemas/environmentalSchemas.js";

const GEO_CACHE_TTL_MS = 60 * 60 * 1000;
const ENV_CACHE_TTL_MS = 10 * 60 * 1000;
const geoCache = new Map<string, { data: NormalizedLocationResult[]; expiresAt: number }>();

async function fetchJsonWithRetry(
  url: string,
  headers: Record<string, string> = {},
  timeoutMs = 8000,
  retries = 1
): Promise<unknown> {
  let lastErr: unknown;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const response = await fetch(url, {
        headers: { Accept: "application/json", ...headers },
        signal: AbortSignal.timeout(timeoutMs),
      });
      if (!response.ok) {
        if (response.status >= 500 && attempt < retries) {
          continue;
        }
        throw new Error(`Upstream HTTP ${response.status}`);
      }
      return await response.json();
    } catch (err) {
      lastErr = err;
      if (attempt >= retries) break;
    }
  }
  throw lastErr;
}

/**
 * Classifies US EPA AQI value into standard severity band.
 */
export function classifyUsAqi(aqi: number | null): AqiSeverity {
  if (aqi === null || Number.isNaN(aqi)) return "Unavailable";
  if (aqi <= 50) return "Good";
  if (aqi <= 100) return "Moderate";
  if (aqi <= 150) return "Sensitive";
  if (aqi <= 200) return "Unhealthy";
  if (aqi <= 300) return "VeryUnhealthy";
  return "Hazardous";
}

/**
 * Estimates winter smog stagnation / inversion trapping risk from wind & humidity.
 */
export function computeStagnationRisk(
  windSpeedKmh: number | null,
  humidityPct: number | null,
  observationIso: string | null
): { risk: StagnationRisk; note: string } {
  if (windSpeedKmh === null) {
    return {
      risk: "Moderate",
      note: "Wind speed unavailable; treat stagnant morning/evening conditions cautiously.",
    };
  }

  let hour = 12;
  if (observationIso) {
    const match = observationIso.match(/T(\d{2}):/);
    if (match) hour = Number(match[1]);
  }
  const isInversionWindow = hour <= 9 || hour >= 20;
  const highHumidity = (humidityPct ?? 0) >= 65;

  if (windSpeedKmh < 7 && (isInversionWindow || highHumidity)) {
    return {
      risk: "High",
      note: `Calm winds (${windSpeedKmh.toFixed(1)} km/h) reduce vertical dispersion and trap surface particulates.`,
    };
  }
  if (windSpeedKmh < 14) {
    return {
      risk: "Moderate",
      note: `Light winds (${windSpeedKmh.toFixed(1)} km/h) offer partial dispersion; watch morning/evening peaks.`,
    };
  }
  return {
    risk: "Low",
    note: `Breezy conditions (${windSpeedKmh.toFixed(1)} km/h) support faster pollutant dispersion.`,
  };
}

function determineDominantPollutant(
  pm25: number | null,
  pm10: number | null,
  ozone: number | null,
  no2: number | null
): "PM2.5" | "PM10" | "O3" | "NO2" | "Unknown" {
  // Compare normalized ratios against WHO 24h/8h reference guidelines
  const ratios: Array<{ name: "PM2.5" | "PM10" | "O3" | "NO2"; score: number }> = [];
  if (pm25 !== null) ratios.push({ name: "PM2.5", score: pm25 / 15 });
  if (pm10 !== null) ratios.push({ name: "PM10", score: pm10 / 45 });
  if (ozone !== null) ratios.push({ name: "O3", score: ozone / 100 });
  if (no2 !== null) ratios.push({ name: "NO2", score: no2 / 25 });

  if (ratios.length === 0) return "Unknown";
  ratios.sort((a, b) => b.score - a.score);
  return ratios[0].name;
}

async function fetchOptionalOpenAqNote(lat: number, lon: number): Promise<string | undefined> {
  if (!env.OPENAQ_API_KEY) return undefined;
  try {
    const url = `https://api.openaq.org/v3/locations?coordinates=${lat.toFixed(4)},${lon.toFixed(4)}&radius=15000&limit=1`;
    const data = (await fetchJsonWithRetry(
      url,
      { "X-API-Key": env.OPENAQ_API_KEY },
      4000,
      0
    )) as { results?: Array<{ name?: string; locality?: string }> };
    const station = data?.results?.[0];
    if (station?.name) {
      return `Nearest OpenAQ station: ${station.name}${station.locality ? ` (${station.locality})` : ""}`;
    }
  } catch {
    // Non-fatal optional enrichment
  }
  return undefined;
}

/**
 * Searches matching global localities via Open-Meteo Geocoding API.
 */
export async function searchLocations(query: string): Promise<NormalizedLocationResult[]> {
  const key = query.toLowerCase();
  const cached = geoCache.get(key);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.data;
  }

  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=6&language=en&format=json`;
  let raw: unknown;
  try {
    raw = await fetchJsonWithRetry(url);
  } catch {
    throw new AppError(
      "Location search service is temporarily unavailable. Please try again shortly.",
      503,
      "GEOCODING_UNAVAILABLE"
    );
  }

  const parsed = openMeteoGeocodingSchema.safeParse(raw);
  if (!parsed.success) {
    throw new AppError("Geocoding provider returned an unexpected format.", 502, "UPSTREAM_INVALID");
  }

  const results: NormalizedLocationResult[] = parsed.data.results.map((r) => ({
    id: r.id,
    name: r.name,
    admin1: r.admin1,
    country: r.country,
    latitude: r.latitude,
    longitude: r.longitude,
    timezone: r.timezone,
  }));

  geoCache.set(key, { data: results, expiresAt: Date.now() + GEO_CACHE_TTL_MS });
  return results;
}

/**
 * Retrieves validated live AQI, PM2.5/PM10, weather, and hourly trends for coordinates.
 * Never fabricates telemetry on upstream errors.
 */
export async function getEnvironmentalReport(params: {
  lat: number;
  lon: number;
  name?: string;
  country?: string;
}): Promise<NormalizedEnvironmentalReport> {
  const gridLat = Math.round(params.lat * 20) / 20;
  const gridLon = Math.round(params.lon * 20) / 20;
  const locationKey = `${gridLat.toFixed(2)}_${gridLon.toFixed(2)}`;

  const existing = await EnvironmentalSnapshotModel.findOne({
    locationKey,
    expiresAt: { $gt: new Date() },
  }).lean();

  if (existing) {
    return {
      ...existing.payload,
      location: {
        ...existing.payload.location,
        name: params.name || existing.payload.location.name,
        country: params.country || existing.payload.location.country,
      },
      provenance: {
        ...existing.payload.provenance,
        isCached: true,
      },
    };
  }

  const aqUrl = `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${params.lat}&longitude=${params.lon}&current=us_aqi,european_aqi,pm2_5,pm10,nitrogen_dioxide,ozone&hourly=pm2_5,pm10,us_aqi&forecast_days=2&timezone=auto`;
  const wxUrl = `https://api.open-meteo.com/v1/forecast?latitude=${params.lat}&longitude=${params.lon}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,wind_direction_10m&timezone=auto`;

  let aqRaw: unknown;
  let wxRaw: unknown;
  try {
    [aqRaw, wxRaw] = await Promise.all([fetchJsonWithRetry(aqUrl), fetchJsonWithRetry(wxUrl)]);
  } catch {
    throw new AppError(
      "Live air-quality and weather provider is currently unreachable. No fabricated data is shown.",
      503,
      "ENVIRONMENTAL_UPSTREAM_UNAVAILABLE"
    );
  }

  const aqParsed = openMeteoAirQualitySchema.safeParse(aqRaw);
  const wxParsed = openMeteoWeatherSchema.safeParse(wxRaw);

  if (!aqParsed.success || !wxParsed.success) {
    throw new AppError(
      "Environmental provider returned incomplete or invalid telemetry.",
      502,
      "ENVIRONMENTAL_VALIDATION_FAILED"
    );
  }

  const aq = aqParsed.data;
  const wx = wxParsed.data;
  const obsTime = aq.current.time ?? wx.current.time ?? null;

  const pm25 = aq.current.pm2_5 ?? null;
  const pm10 = aq.current.pm10 ?? null;
  const usAqi = aq.current.us_aqi ?? null;
  const euAqi = aq.current.european_aqi ?? null;
  const no2 = aq.current.nitrogen_dioxide ?? null;
  const ozone = aq.current.ozone ?? null;

  const windSpeed = wx.current.wind_speed_10m ?? null;
  const humidity = wx.current.relative_humidity_2m ?? null;
  const stagnation = computeStagnationRisk(windSpeed, humidity, obsTime);

  // Extract 24-hour window centered from current observation hour (or first 24 hours)
  let startIdx = 0;
  if (obsTime) {
    const obsHourPrefix = obsTime.slice(0, 13);
    const foundIdx = aq.hourly.time.findIndex((t) => t.startsWith(obsHourPrefix));
    if (foundIdx >= 0) startIdx = Math.max(0, foundIdx - 6);
  }
  const endIdx = Math.min(aq.hourly.time.length, startIdx + 24);
  const hourlyTrend = [];
  for (let i = startIdx; i < endIdx; i++) {
    hourlyTrend.push({
      time: aq.hourly.time[i],
      pm25: aq.hourly.pm2_5[i] ?? null,
      pm10: aq.hourly.pm10[i] ?? null,
      usAqi: aq.hourly.us_aqi[i] ?? null,
    });
  }

  const groundStationNote = await fetchOptionalOpenAqNote(params.lat, params.lon);
  const now = new Date();

  const report: NormalizedEnvironmentalReport = {
    location: {
      name: params.name || `${params.lat.toFixed(2)}, ${params.lon.toFixed(2)}`,
      country: params.country || "",
      latitude: aq.latitude,
      longitude: aq.longitude,
      timezone: aq.timezone,
    },
    current: {
      aqi: usAqi,
      europeanAqi: euAqi,
      pm25,
      pm10,
      no2,
      ozone,
      severity: classifyUsAqi(usAqi),
      dominantPollutant: determineDominantPollutant(pm25, pm10, ozone, no2),
    },
    weather: {
      temperatureC: wx.current.temperature_2m ?? null,
      humidityPct: humidity,
      windSpeedKmh: windSpeed,
      windDirectionDeg: wx.current.wind_direction_10m ?? null,
      stagnationRisk: stagnation.risk,
      stagnationNote: stagnation.note,
    },
    hourlyTrend,
    provenance: {
      provider: "Open-Meteo Air Quality & Weather",
      attribution: "Air quality & weather data by Open-Meteo.com",
      fetchedAt: now.toISOString(),
      observationTime: obsTime,
      isCached: false,
      ...(groundStationNote ? { groundStationNote } : {}),
    },
  };

  await EnvironmentalSnapshotModel.findOneAndUpdate(
    { locationKey },
    {
      locationKey,
      payload: report,
      fetchedAt: now,
      expiresAt: new Date(now.getTime() + ENV_CACHE_TTL_MS),
    },
    { upsert: true, new: true }
  );

  return report;
}
