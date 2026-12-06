import type { ApiErrorBody, HealthResponse } from "../types/api";
import type { EnvironmentalReport, LocationSearchResult } from "../types/environment";

export class ApiClientError extends Error {
  public readonly status: number;
  public readonly code: string;

  constructor(message: string, status: number, code = "API_ERROR") {
    super(message);
    this.name = "ApiClientError";
    this.status = status;
    this.code = code;
  }
}

/**
 * Performs a typed JSON request against the Express backend (/api/*).
 */
export async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch(path, {
      headers: {
        "Content-Type": "application/json",
        ...(init?.headers ?? {}),
      },
      ...init,
    });
  } catch {
    throw new ApiClientError(
      "Unable to reach the BreatheWise backend server. Ensure the API server is running.",
      0,
      "NETWORK_ERROR"
    );
  }

  const contentType = response.headers.get("content-type") ?? "";
  const isJson = contentType.includes("application/json");
  const body: unknown = isJson ? await response.json() : null;

  if (!response.ok) {
    const errBody = (body ?? {}) as ApiErrorBody;
    const message =
      errBody.error?.message ?? `Request failed with HTTP status ${response.status}.`;
    const code = errBody.error?.code ?? "HTTP_ERROR";
    throw new ApiClientError(message, response.status, code);
  }

  return body as T;
}

/**
 * Fetches live backend & database readiness from GET /api/health.
 */
export function fetchHealth(): Promise<HealthResponse> {
  return apiFetch<HealthResponse>("/api/health");
}

/**
 * Searches matching global cities/districts via Open-Meteo Geocoding proxy.
 */
export async function searchLocations(query: string): Promise<LocationSearchResult[]> {
  const params = new URLSearchParams({ q: query.trim() });
  const data = await apiFetch<{ results: LocationSearchResult[] }>(
    `/api/environment/search?${params.toString()}`
  );
  return data.results;
}

/**
 * Fetches validated live AQI, PM2.5, PM10, weather, and 24h hourly trends.
 */
export function fetchCurrentEnvironment(params: {
  lat: number;
  lon: number;
  name?: string;
  country?: string;
}): Promise<EnvironmentalReport> {
  const search = new URLSearchParams({
    lat: String(params.lat),
    lon: String(params.lon),
  });
  if (params.name) search.set("name", params.name);
  if (params.country) search.set("country", params.country);
  return apiFetch<EnvironmentalReport>(`/api/environment/current?${search.toString()}`);
}
