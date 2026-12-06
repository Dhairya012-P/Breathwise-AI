import type { ApiErrorBody, HealthResponse } from "../types/api";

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
