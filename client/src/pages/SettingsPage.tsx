import { Activity, Database, Download, RefreshCw, ShieldCheck, Trash2 } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import { Card } from "../components/ui/Card";
import { ErrorBanner } from "../components/ui/ErrorBanner";
import { PageHeader } from "../components/ui/PageHeader";
import { ScrollReveal } from "../components/ui/ScrollReveal";
import { StatusBadge } from "../components/ui/StatusBadge";
import { useAppDraft } from "../context/AppDraftContext";

export default function SettingsPage() {
  const {
    clientId,
    profileSyncStatus,
    profileSyncError,
    exportProfileJson,
    resetProfile,
    health,
    healthLoading,
    healthError,
    refreshHealth,
  } = useAppDraft();
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const handleExport = async () => {
    setBusy(true);
    const data = await exportProfileJson();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "breathewise-profile-export.json";
    a.click();
    URL.revokeObjectURL(url);
    setBusy(false);
    setStatusMessage("Exported your profile data as JSON.");
  };

  const handleDelete = async () => {
    setBusy(true);
    await resetProfile();
    setBusy(false);
    setStatusMessage("Deleted your stored MongoDB profile (if any) and cleared local draft.");
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Privacy & System Diagnostics"
        title="Settings, Privacy & API Status"
        description="Inspect live backend and MongoDB connectivity, export your stored profile data, or delete your stored profile anytime."
      />

      {statusMessage && (
        <div
          role="status"
          className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-900"
        >
          {statusMessage}
        </div>
      )}

      {profileSyncError && (
        <ErrorBanner title="Profile sync warning" message={profileSyncError} />
      )}

      <div className="grid gap-5 lg:grid-cols-2">
        {/* Live System Diagnostics */}
        <ScrollReveal>
          <Card className="h-full space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 font-display text-base font-bold text-ink">
                <Activity className="h-5 w-5 text-brand-600" />
                Live Backend & MongoDB Diagnostics
              </h2>
              <button
                type="button"
                onClick={() => void refreshHealth()}
                disabled={healthLoading}
                className="btn-3d-secondary !px-3 !py-1.5 !text-xs"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${healthLoading ? "animate-spin" : ""}`} />
                Refresh
              </button>
            </div>

            {healthError && (
              <ErrorBanner
                title="API Unreachable"
                message={healthError}
                onRetry={() => void refreshHealth()}
              />
            )}

            {health && (
              <dl className="space-y-2.5 text-sm">
                <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                  <dt className="text-ink-subtle">API Status</dt>
                  <dd>
                    <StatusBadge
                      label={health.status === "ok" ? "Online" : "Degraded"}
                      tone={health.status === "ok" ? "good" : "warning"}
                    />
                  </dd>
                </div>
                <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                  <dt className="flex items-center gap-1.5 text-ink-subtle">
                    <Database className="h-4 w-4 text-brand-600" />
                    Database Mode
                  </dt>
                  <dd className="font-mono text-xs font-semibold text-ink">{health.db.mode}</dd>
                </div>
                <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                  <dt className="text-ink-subtle">Database Name</dt>
                  <dd className="font-mono text-xs font-semibold text-ink">
                    {health.db.name ?? "N/A"}
                  </dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="text-ink-subtle">Last Checked</dt>
                  <dd className="font-mono text-xs text-ink-muted">
                    {new Date(health.timestamp).toLocaleTimeString()}
                  </dd>
                </div>
              </dl>
            )}
          </Card>
        </ScrollReveal>

        {/* Privacy & Data Controls */}
        <ScrollReveal delayMs={80}>
          <Card className="flex h-full flex-col justify-between space-y-4">
            <div>
              <div className="flex items-center justify-between gap-2">
                <h2 className="flex items-center gap-2 font-display text-base font-bold text-ink">
                  <ShieldCheck className="h-5 w-5 text-emeraldAir-600" />
                  Data Minimization & Privacy Controls
                </h2>
                <StatusBadge
                  label={profileSyncStatus === "synced" ? "Synced to DB" : "Local Only"}
                  tone={profileSyncStatus === "synced" ? "good" : "neutral"}
                />
              </div>
              <p className="mt-2 text-sm text-ink-muted">
                BreatheWise stores only neighborhood-level coordinates (~1.1 km precision) and
                lifestyle context under an anonymous ID—never exact street addresses or PII.
              </p>
              <p className="mt-2 font-mono text-xs text-ink-subtle">
                Anonymous Client ID: <span className="text-ink">{clientId}</span>
              </p>
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                disabled={busy}
                onClick={() => void handleExport()}
                className="btn-3d-secondary !text-xs"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                Export Profile JSON
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => void handleDelete()}
                className="inline-flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 text-xs font-bold text-rose-800 transition hover:bg-rose-100"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
                Delete Stored Profile
              </button>
              <Link to="/onboarding" className="btn-3d-primary !text-xs">
                Edit Profile
              </Link>
            </div>
          </Card>
        </ScrollReveal>
      </div>
    </div>
  );
}
