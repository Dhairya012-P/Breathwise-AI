export type AqiSeverity =
  | "Good"
  | "Moderate"
  | "Sensitive"
  | "Unhealthy"
  | "VeryUnhealthy"
  | "Hazardous"
  | "Unavailable";

export type StagnationRisk = "Low" | "Moderate" | "High";

export interface LocationSearchResult {
  id: number;
  name: string;
  admin1: string;
  country: string;
  latitude: number;
  longitude: number;
  timezone: string;
}

export interface HourlyTrendPoint {
  time: string;
  pm25: number | null;
  pm10: number | null;
  usAqi: number | null;
}

export interface EnvironmentalReport {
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
  hourlyTrend: HourlyTrendPoint[];
  provenance: {
    provider: string;
    attribution: string;
    fetchedAt: string;
    observationTime: string | null;
    isCached: boolean;
    groundStationNote?: string;
  };
}
