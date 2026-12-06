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
import { useScrollProgress } from "../../hooks/useScrollTide";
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
  const { progress } = useScrollProgress();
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
          <Link to="/" className="group flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-brand-600 to-emeraldAir-600 text-white shadow-btn-3d transition-transform duration-300 group-hover:scale-105">
              <Wind className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <span className="block font-display text-base font-extrabold tracking-tight text-ink">
                BreatheWise AI
              </span>
              <span className="block text-[11px] font-semibold text-brand-700">
                Environmental Advisor
              </span>
            </div>
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="rounded-lg p-1.5 text-ink-muted transition hover:bg-slate-100 lg:hidden"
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
                `group flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-all duration-200 ${
                  isActive
                    ? "bg-gradient-to-r from-brand-600 to-emeraldAir-600 text-white shadow-btn-3d translate-x-0.5"
                    : "text-ink-muted hover:translate-x-1 hover:bg-brand-50/80 hover:text-brand-800"
                }`
              }
            >
              <Icon className="h-4 w-4 shrink-0 transition-transform duration-200 group-hover:scale-110" aria-hidden="true" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
      </div>

      <div className="m-3 rounded-2xl border border-brand-200/70 bg-gradient-to-br from-brand-50/80 to-emeraldAir-50/60 p-3.5 text-xs text-ink-muted shadow-sm">
        <div className="flex items-center gap-1.5 font-bold text-brand-900">
          <ShieldCheck className="h-4 w-4 text-brand-700" aria-hidden="true" />
          <span>Evidence & Safety</span>
        </div>
        <p className="mt-1 leading-relaxed text-ink-muted">
          Guidance supports daily environmental choices and does not replace medical advice.
        </p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen text-ink lg:flex">
      {/* Scrolltide Top Progress Ribbon */}
      <div aria-hidden="true" className="fixed left-0 top-0 z-50 h-0.5 w-full bg-transparent">
        <div
          className="h-full bg-gradient-to-r from-brand-500 via-cyan-400 to-emeraldAir-500 transition-[width] duration-75 ease-out"
          style={{ width: `${Math.round(progress * 100)}%` }}
        />
      </div>
      {/* Desktop Sidebar */}
      <aside className="hidden border-r border-white/80 bg-white/80 shadow-sm backdrop-blur-xl lg:sticky lg:top-0 lg:block lg:h-screen lg:w-64 lg:shrink-0">
        {navContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden" role="dialog" aria-modal="true">
          <div
            className="fixed inset-0 bg-ink/40 backdrop-blur-sm transition-opacity"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 h-full w-72 max-w-[85vw] bg-white/95 shadow-2xl backdrop-blur-xl">
            {navContent}
          </aside>
        </div>
      )}

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 border-b border-white/80 bg-white/75 backdrop-blur-xl">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                className="rounded-xl border border-slate-200 bg-white p-2 text-ink-muted shadow-xs transition hover:border-brand-300 hover:bg-brand-50 lg:hidden"
                aria-label="Open navigation menu"
              >
                <Menu className="h-5 w-5" aria-hidden="true" />
              </button>

              <Link
                to="/onboarding"
                className="flex min-w-0 items-center gap-1.5 rounded-full border border-brand-200/80 bg-white px-3.5 py-1.5 text-xs font-semibold text-ink shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-brand-400 hover:shadow-md"
              >
                <MapPin className="h-3.5 w-3.5 shrink-0 text-brand-600" aria-hidden="true" />
                <span className="truncate">
                  {profile.location.name
                    ? `${profile.location.name}${profile.location.country ? `, ${profile.location.country}` : ""}`
                    : "Select location"}
                </span>
              </Link>

              <span className="hidden truncate text-xs text-ink-subtle sm:inline">
                Profile:{" "}
                <strong className="font-semibold text-ink">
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
                <Activity className="h-3.5 w-3.5 text-brand-600" aria-hidden="true" />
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

        <footer className="border-t border-white/80 bg-white/70 px-4 py-4 text-xs text-ink-subtle backdrop-blur-md sm:px-6">
          <div className="mx-auto flex max-w-6xl flex-col justify-between gap-2 sm:flex-row sm:items-center">
            <p>
              <strong className="text-ink">BreatheWise AI</strong> — Environmental decision-support
              platform. Not a substitute for professional medical care.
            </p>
            <p>Never fabricates AQI telemetry; all impact factors documented openly.</p>
          </div>
        </footer>
      </div>
    </div>
  );
}
