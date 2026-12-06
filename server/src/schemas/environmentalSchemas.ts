import { z } from "zod";

export const searchQuerySchema = z.object({
  q: z.string().trim().min(2, "Search query must be at least 2 characters.").max(100),
});

export const currentEnvQuerySchema = z.object({
  lat: z.coerce.number().min(-90).max(90),
  lon: z.coerce.number().min(-180).max(180),
  name: z.string().trim().max(120).optional(),
  country: z.string().trim().max(80).optional(),
});

export const openMeteoGeocodingSchema = z.object({
  results: z
    .array(
      z.object({
        id: z.number(),
        name: z.string(),
        latitude: z.number(),
        longitude: z.number(),
        country: z.string().optional().default(""),
        admin1: z.string().optional().default(""),
        timezone: z.string().optional().default("UTC"),
      })
    )
    .optional()
    .default([]),
});

export const openMeteoAirQualitySchema = z.object({
  latitude: z.number(),
  longitude: z.number(),
  timezone: z.string().optional().default("UTC"),
  current: z.object({
    time: z.string().nullable().optional(),
    us_aqi: z.number().nullable().optional(),
    european_aqi: z.number().nullable().optional(),
    pm2_5: z.number().nullable().optional(),
    pm10: z.number().nullable().optional(),
    nitrogen_dioxide: z.number().nullable().optional(),
    ozone: z.number().nullable().optional(),
  }),
  hourly: z.object({
    time: z.array(z.string()),
    pm2_5: z.array(z.number().nullable()),
    pm10: z.array(z.number().nullable()),
    us_aqi: z.array(z.number().nullable()),
  }),
});

export const openMeteoWeatherSchema = z.object({
  timezone: z.string().optional().default("UTC"),
  current: z.object({
    time: z.string().nullable().optional(),
    temperature_2m: z.number().nullable().optional(),
    relative_humidity_2m: z.number().nullable().optional(),
    wind_speed_10m: z.number().nullable().optional(),
    wind_direction_10m: z.number().nullable().optional(),
  }),
});

export type AqiSeverity =
  | "Good"
  | "Moderate"
  | "Sensitive"
  | "Unhealthy"
  | "VeryUnhealthy"
  | "Hazardous"
  | "Unavailable";

export type StagnationRisk = "Low" | "Moderate" | "High";

export interface NormalizedLocationResult {
  id: number;
  name: string;
  admin1: string;
  country: string;
  latitude: number;
  longitude: number;
  timezone: string;
}

export interface NormalizedEnvironmentalReport {
  location: {
    name: string;
    country: string;
    latitude: number;
    longitude: number;
    timezone: string;
  };
  current: {
    aqi: number | null;
    europeanAqi: number | null;
    pm25: number | null;
    pm10: number | null;
    no2: number | null;
    ozone: number | null;
    severity: AqiSeverity;
    dominantPollutant: "PM2.5" | "PM10" | "O3" | "NO2" | "Unknown";
  };
  weather: {
    temperatureC: number | null;
    humidityPct: number | null;
    windSpeedKmh: number | null;
    windDirectionDeg: number | null;
    stagnationRisk: StagnationRisk;
    stagnationNote: string;
  };
  hourlyTrend: Array<{
    time: string;
    pm25: number | null;
    pm10: number | null;
    usAqi: number | null;
  }>;
  provenance: {
    provider: string;
    attribution: string;
    fetchedAt: string;
    observationTime: string | null;
    isCached: boolean;
    groundStationNote?: string;
  };
}
