import type {
  AdvisorRecommendResult,
  AdvisorSessionRecord,
} from "../types/advisor";
import type { ApiErrorBody, HealthResponse } from "../types/api";
import type { PersonaPreset, UserProfileDraft } from "../types/domain";
import type { EnvironmentalReport, LocationSearchResult } from "../types/environment";
import type { CommunityOverviewResponse } from "../types/community";
import type {
  ActionLogRecord,
  ActionType,
  EmissionFactorRow,
  ImpactSummaryResponse,
  SustainabilityAlternativesResponse,
} from "../types/impact";
import type {
  DynamicRoutineResponse,
  IndoorGuidanceResponse,
} from "../types/protection";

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

export interface PersistedProfile extends UserProfileDraft {
  clientId: string;
  updatedAt?: string;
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

/**
 * Loads stored user profile from MongoDB by anonymous clientId. Returns null if 404.
 */
export async function fetchProfile(clientId: string): Promise<PersistedProfile | null> {
  const data = await apiFetch<{ profile: PersistedProfile | null }>(
    `/api/profiles/${encodeURIComponent(clientId)}`
  );
  return data.profile;
}

export async function saveProfileApi(
  clientId: string,
  profile: UserProfileDraft
): Promise<PersistedProfile> {
  const data = await apiFetch<{ profile: PersistedProfile }>(
    `/api/profiles/${encodeURIComponent(clientId)}`,
    {
      method: "PUT",
      body: JSON.stringify(profile),
    }
  );
  return data.profile;
}

export async function applyProfilePresetApi(
  clientId: string,
  preset: Exclude<PersonaPreset, "custom">
): Promise<PersistedProfile> {
  const data = await apiFetch<{ profile: PersistedProfile }>(
    `/api/profiles/${encodeURIComponent(clientId)}/preset`,
    {
      method: "POST",
      body: JSON.stringify({ preset }),
    }
  );
  return data.profile;
}

export async function exportProfileApi(clientId: string): Promise<unknown> {
  return apiFetch<unknown>(`/api/profiles/${encodeURIComponent(clientId)}/export`);
}

export async function deleteProfileApi(clientId: string): Promise<{ deleted: boolean }> {
  return apiFetch<{ deleted: boolean }>(`/api/profiles/${encodeURIComponent(clientId)}`, {
    method: "DELETE",
  });
}

export function requestAdvisorRecommendation(payload: {
  clientId: string;
  question?: string;
  sessionId?: string;
  locationOverride?: {
    name: string;
    country?: string;
    latitude: number;
    longitude: number;
  };
}): Promise<AdvisorRecommendResult> {
  return apiFetch<AdvisorRecommendResult>("/api/advisor/recommend", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function fetchAdvisorSessions(
  clientId: string
): Promise<AdvisorSessionRecord[]> {
  const data = await apiFetch<{ sessions: AdvisorSessionRecord[] }>(
    `/api/advisor/sessions/${encodeURIComponent(clientId)}`
  );
  return data.sessions;
}

export function clearAdvisorSessionsApi(
  clientId: string
): Promise<{ deletedCount: number }> {
  return apiFetch<{ deletedCount: number }>(
    `/api/advisor/sessions/${encodeURIComponent(clientId)}`,
    { method: "DELETE" }
  );
}

export function fetchDynamicRoutine(payload: {
  clientId: string;
  locationOverride?: {
    name: string;
    country?: string;
    latitude: number;
    longitude: number;
  };
}): Promise<DynamicRoutineResponse> {
  return apiFetch<DynamicRoutineResponse>("/api/routine/generate", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function fetchIndoorGuidance(payload: {
  clientId: string;
  locationOverride?: {
    name: string;
    country?: string;
    latitude: number;
    longitude: number;
  };
}): Promise<IndoorGuidanceResponse> {
  return apiFetch<IndoorGuidanceResponse>("/api/indoor/guidance", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function fetchSustainabilityAlternatives(payload: {
  clientId: string;
  locationOverride?: {
    name: string;
    country?: string;
    latitude: number;
    longitude: number;
  };
}): Promise<SustainabilityAlternativesResponse> {
  return apiFetch<SustainabilityAlternativesResponse>("/api/sustainability/alternatives", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function fetchEmissionFactors(): Promise<EmissionFactorRow[]> {
  const data = await apiFetch<{ factors: EmissionFactorRow[] }>("/api/impact/factors");
  return data.factors;
}

export function fetchImpactSummary(clientId: string): Promise<ImpactSummaryResponse> {
  return apiFetch<ImpactSummaryResponse>(
    `/api/impact/summary/${encodeURIComponent(clientId)}`
  );
}

export async function createActionLog(payload: {
  clientId: string;
  actionType: ActionType;
  quantity: number;
  outdoorPm25UgM3?: number;
  measuredIndoorPmBefore?: number;
  measuredIndoorPmAfter?: number;
  notes?: string;
}): Promise<ActionLogRecord> {
  const data = await apiFetch<{ log: ActionLogRecord }>("/api/impact/logs", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  return data.log;
}

export function deleteActionLogApi(
  clientId: string,
  logId: string
): Promise<{ deleted: boolean }> {
  return apiFetch<{ deleted: boolean }>(
    `/api/impact/logs/${encodeURIComponent(clientId)}/${encodeURIComponent(logId)}`,
    { method: "DELETE" }
  );
}

export function fetchCommunityOverview(
  clientId: string
): Promise<CommunityOverviewResponse> {
  const params = new URLSearchParams({ clientId });
  return apiFetch<CommunityOverviewResponse>(`/api/community/overview?${params.toString()}`);
}

export function toggleCommunityChallenge(
  slug: string,
  clientId: string
): Promise<{ joined: boolean; slug: string }> {
  return apiFetch<{ joined: boolean; slug: string }>(
    `/api/community/challenges/${encodeURIComponent(slug)}/toggle`,
    {
      method: "POST",
      body: JSON.stringify({ clientId }),
    }
  );
}

export function contributeCommunityChallenge(
  slug: string,
  clientId: string,
  units = 1
): Promise<{ slug: string; myContributedUnits: number }> {
  return apiFetch<{ slug: string; myContributedUnits: number }>(
    `/api/community/challenges/${encodeURIComponent(slug)}/contribute`,
    {
      method: "POST",
      body: JSON.stringify({ clientId, units }),
    }
  );
}
