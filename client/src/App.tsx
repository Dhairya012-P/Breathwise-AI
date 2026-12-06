import { Activity, Database, RefreshCw, ShieldCheck, Wind } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { Link, Route, Routes } from "react-router-dom";
import { ApiClientError, fetchHealth } from "./api/client";
import { EmptyState } from "./components/ui/EmptyState";
import { ErrorBanner } from "./components/ui/ErrorBanner";
import { LoadingSpinner } from "./components/ui/LoadingSpinner";
import { StatusBadge } from "./components/ui/StatusBadge";
import type { HealthResponse } from "./types/api";

function FoundationHome({
  health,
  loading,
  error,
  onRefresh,
}: {
  health: HealthResponse | null;
  loading: boolean;
  error: string | null;
  onRefresh: () => void;
}) {
  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-teal-700">
              Phase 1 Foundation Check
            </p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
              BreatheWise AI
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Understand Your Air. Protect Your Family. Change Your Impact.
            </p>
          </div>
          <button
            type="button"
            onClick={onRefresh}
            disabled={loading}
            className="inline-flex items-center gap-2 self-start rounded-lg bg-teal-700 px-4 py-2 text-sm font-medium text-white transition hover:bg-teal-800 disabled:opacity-60"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} aria-hidden="true" />
            Check API Health
          </button>
        </div>
      </section>

      <section aria-label="Backend connectivity status" className="space-y-3">
        {loading && <LoadingSpinner label="Verifying Express API & MongoDB connection..." />}

        {!loading && error && (
          <ErrorBanner
            title="Backend connection unavailable"
            message={error}
            onRetry={onRefresh}
          />
        )}

        {!loading && !error && health && (
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-sm font-medium text-slate-700">
                  <Activity className="h-4 w-4 text-teal-600" aria-hidden="true" />
                  Backend Service
                </span>
                <StatusBadge
                  label={health.status === "ok" ? "Online" : "Degraded"}
                  tone={health.status === "ok" ? "good" : "warning"}
                />
              </div>
              <dl className="mt-4 space-y-1.5 text-sm text-slate-600">
                <div className="flex justify-between">
                  <dt>Service</dt>
                  <dd className="font-mono text-slate-900">{health.service}</dd>
                </div>
                <div className="flex justify-between">
                  <dt>Environment</dt>
                  <dd className="font-mono text-slate-900">{health.environment}</dd>
                </div>
                <div className="flex justify-between">
                  <dt>Last Checked</dt>
                  <dd className="font-mono text-xs text-slate-900">
                    {new Date(health.timestamp).toLocaleTimeString()}
                  </dd>
                </div>
              </dl>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-sm font-medium text-slate-700">
                  <Database className="h-4 w-4 text-teal-600" aria-hidden="true" />
                  MongoDB Connection
                </span>
                <StatusBadge
                  label={health.db.connected ? "Connected" : "Disconnected"}
                  tone={health.db.connected ? "good" : "danger"}
                />
              </div>
              <dl className="mt-4 space-y-1.5 text-sm text-slate-600">
                <div className="flex justify-between">
                  <dt>Database Name</dt>
                  <dd className="font-mono text-slate-900">{health.db.name ?? "N/A"}</dd>
                </div>
                <div className="flex justify-between">
                  <dt>Connection Mode</dt>
                  <dd className="font-mono text-slate-900">{health.db.mode}</dd>
                </div>
                <div className="flex justify-between">
                  <dt>Mongoose ReadyState</dt>
                  <dd className="font-mono text-slate-900">{health.db.readyState}</dd>
                </div>
              </dl>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}

function PhasePlaceholder({ title, description }: { title: string; description: string }) {
  return (
    <EmptyState
      title={title}
      description={description}
      icon={<ShieldCheck className="h-8 w-8 text-teal-600" aria-hidden="true" />}
      action={
        <Link
          to="/"
          className="inline-flex items-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          Back to Foundation Status
        </Link>
      }
    />
  );
}

export default function App() {
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadHealth = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchHealth();
      setHealth(data);
    } catch (err) {
      const msg =
        err instanceof ApiClientError
          ? err.message
          : "Unexpected error while checking backend health.";
      setError(msg);
      setHealth(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadHealth();
  }, [loadHealth]);

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3 sm:px-6">
          <Link to="/" className="flex items-center gap-2 font-semibold text-slate-900">
            <Wind className="h-5 w-5 text-teal-700" aria-hidden="true" />
            <span>BreatheWise AI</span>
          </Link>
          <nav aria-label="Foundation navigation" className="flex gap-4 text-sm text-slate-600">
            <Link to="/" className="hover:text-teal-700">
              Status
            </Link>
            <Link to="/dashboard" className="hover:text-teal-700">
              Dashboard
            </Link>
            <Link to="/advisor" className="hover:text-teal-700">
              AI Advisor
            </Link>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
        <Routes>
          <Route
            path="/"
            element={
              <FoundationHome
                health={health}
                loading={loading}
                error={error}
                onRefresh={() => void loadHealth()}
              />
            }
          />
          <Route
            path="/dashboard"
            element={
              <PhasePlaceholder
                title="Main Dashboard — Scheduled for Phase 2 & 3"
                description="Live AQI intelligence, weather dispersion context, and personalized overview cards will be built in the upcoming UI/UX and Environmental Data phases."
              />
            }
          />
          <Route
            path="/advisor"
            element={
              <PhasePlaceholder
                title="GenAI Advisor — Scheduled for Phase 2 & 5"
                description="Context-aware structured recommendations and multi-turn Q&A will be integrated after the UI shell and profile foundation are in place."
              />
            }
          />
          <Route
            path="*"
            element={
              <PhasePlaceholder
                title="Page Not Found"
                description="The requested route does not exist yet in the Phase 1 foundation shell."
              />
            }
          />
        </Routes>
      </main>
    </div>
  );
}
