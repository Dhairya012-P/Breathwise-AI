import {
  Activity,
  BarChart3,
  Bot,
  CalendarClock,
  Home,
  LayoutDashboard,
  Leaf,
  MapPin,
  Menu,
  Settings,
  ShieldCheck,
  UserCheck,
  Users,
  Wind,
  X,
} from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { useAppDraft } from "../../context/AppDraftContext";
import { StatusBadge } from "../ui/StatusBadge";

const NAV_ITEMS = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/air-quality", label: "Air Quality", icon: Wind },
  { to: "/advisor", label: "AI Advisor", icon: Bot },
  { to: "/routine", label: "Daily Routine", icon: CalendarClock },
  { to: "/indoor", label: "Indoor Guide", icon: Home },
  { to: "/sustainability", label: "Sustainability", icon: Leaf },
  { to: "/impact", label: "Impact Calculator", icon: BarChart3 },
  { to: "/community", label: "Community", icon: Users },
  { to: "/onboarding", label: "Profile Setup", icon: UserCheck },
  { to: "/settings", label: "Settings", icon: Settings },
];

export function AppLayout({ children }: { children: ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { profile, health, healthLoading } = useAppDraft();
  const location = useLocation();

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const navContent = (
    <div className="flex h-full flex-col justify-between">
      <div>
        <div className="flex items-center justify-between px-4 py-5">
          <Link to="/" className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-700 text-white shadow-sm">
              <Wind className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <span className="block font-display text-base font-bold tracking-tight text-ink">
                BreatheWise AI
              </span>
              <span className="block text-[11px] font-medium text-ink-subtle">
                Environmental Advisor
              </span>
            </div>
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="rounded-lg p-1.5 text-ink-muted hover:bg-slate-100 lg:hidden"
            aria-label="Close navigation menu"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <nav aria-label="Primary application navigation" className="space-y-1 px-3">
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                  isActive
                    ? "bg-brand-700 text-white shadow-sm"
                    : "text-ink-muted hover:bg-slate-100 hover:text-ink"
                }`
              }
            >
              <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
      </div>

      <div className="m-3 rounded-xl border border-slate-200 bg-canvas p-3 text-xs text-ink-muted">
        <div className="flex items-center gap-1.5 font-semibold text-ink">
          <ShieldCheck className="h-4 w-4 text-brand-700" aria-hidden="true" />
          <span>Evidence & Safety</span>
        </div>
        <p className="mt-1 leading-relaxed text-ink-subtle">
          Guidance supports daily environmental choices and does not replace medical advice.
        </p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-canvas text-ink lg:flex">
      {/* Desktop Sidebar */}
      <aside className="hidden border-r border-slate-200/90 bg-white lg:sticky lg:top-0 lg:block lg:h-screen lg:w-64 lg:shrink-0">
        {navContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden" role="dialog" aria-modal="true">
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 h-full w-72 max-w-[85vw] bg-white shadow-xl">
            {navContent}
          </aside>
        </div>
      )}

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                className="rounded-lg border border-slate-200 p-2 text-ink-muted hover:bg-slate-100 lg:hidden"
                aria-label="Open navigation menu"
              >
                <Menu className="h-5 w-5" aria-hidden="true" />
              </button>

              <Link
                to="/onboarding"
                className="flex min-w-0 items-center gap-1.5 rounded-full border border-slate-200 bg-canvas px-3 py-1 text-xs font-medium text-ink transition hover:border-brand-500"
              >
                <MapPin className="h-3.5 w-3.5 shrink-0 text-brand-700" aria-hidden="true" />
                <span className="truncate">
                  {profile.location.name
                    ? `${profile.location.name}${profile.location.country ? `, ${profile.location.country}` : ""}`
                    : "Select location"}
                </span>
              </Link>

              <span className="hidden truncate text-xs text-ink-subtle sm:inline">
                Profile:{" "}
                <strong className="font-medium text-ink">
                  {profile.displayName || "Guest Draft"}
                </strong>
              </span>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <Link
                to="/settings"
                className="inline-flex items-center gap-1.5 rounded-full text-xs"
                title="View API and database status"
              >
                <Activity className="h-3.5 w-3.5 text-brand-700" aria-hidden="true" />
                {healthLoading ? (
                  <StatusBadge label="Checking API" tone="neutral" />
                ) : health?.status === "ok" ? (
                  <StatusBadge label="API Online" tone="good" />
                ) : (
                  <StatusBadge label="API Offline" tone="danger" />
                )}
              </Link>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
          {children}
        </main>

        <footer className="border-t border-slate-200/80 bg-white px-4 py-4 text-xs text-ink-subtle sm:px-6">
          <div className="mx-auto flex max-w-6xl flex-col justify-between gap-2 sm:flex-row sm:items-center">
            <p>
              <strong>BreatheWise AI</strong> — Environmental decision-support platform. Not a
              substitute for professional medical care.
            </p>
            <p>Never fabricates AQI telemetry; all impact factors documented openly.</p>
          </div>
        </footer>
      </div>
    </div>
  );
}
