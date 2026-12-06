export interface DatabaseStatus {
  connected: boolean;
  readyState: number;
  mode: "configured-uri" | "memory-dev-fallback" | "disconnected";
  name: string | null;
}

export interface HealthResponse {
  status: "ok" | "degraded";
  service: string;
  environment: string;
  db: DatabaseStatus;
  timestamp: string;
}

export interface ApiErrorBody {
  error?: {
    code?: string;
    message?: string;
    details?: Record<string, string[] | undefined>;
  };
}
