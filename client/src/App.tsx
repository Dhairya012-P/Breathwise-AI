import { Layers } from "lucide-react";
import { lazy, Suspense } from "react";
import { Link, Route, Routes } from "react-router-dom";
import { AppLayout } from "./components/layout/AppLayout";
import { EmptyState } from "./components/ui/EmptyState";
import { LoadingSpinner } from "./components/ui/LoadingSpinner";
import LandingPage from "./pages/LandingPage";

const OnboardingPage = lazy(() => import("./pages/OnboardingPage"));
const DashboardPage = lazy(() => import("./pages/DashboardPage"));
const AirQualityPage = lazy(() => import("./pages/AirQualityPage"));
const AdvisorPage = lazy(() => import("./pages/AdvisorPage"));
const RoutinePlannerPage = lazy(() => import("./pages/RoutinePlannerPage"));
const IndoorGuidePage = lazy(() => import("./pages/IndoorGuidePage"));
const SustainabilityPage = lazy(() => import("./pages/SustainabilityPage"));
const ImpactPage = lazy(() => import("./pages/ImpactPage"));
const CommunityPage = lazy(() => import("./pages/CommunityPage"));
const SettingsPage = lazy(() => import("./pages/SettingsPage"));

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route
        path="/*"
        element={
          <AppLayout>
            <Suspense fallback={<LoadingSpinner label="Loading workspace module..." />}>
              <Routes>
                <Route path="/onboarding" element={<OnboardingPage />} />
                <Route path="/dashboard" element={<DashboardPage />} />
                <Route path="/air-quality" element={<AirQualityPage />} />
                <Route path="/advisor" element={<AdvisorPage />} />
                <Route path="/routine" element={<RoutinePlannerPage />} />
                <Route path="/indoor" element={<IndoorGuidePage />} />
                <Route path="/sustainability" element={<SustainabilityPage />} />
                <Route path="/impact" element={<ImpactPage />} />
                <Route path="/community" element={<CommunityPage />} />
                <Route path="/settings" element={<SettingsPage />} />
                <Route
                  path="*"
                  element={
                    <EmptyState
                      title="Page Not Found"
                      description="The requested route does not exist. Return to the dashboard or choose a module from the sidebar."
                      icon={<Layers className="h-8 w-8 text-brand-700" aria-hidden="true" />}
                      action={
                        <Link to="/dashboard" className="btn-3d-primary">
                          Back to Dashboard
                        </Link>
                      }
                    />
                  }
                />
              </Routes>
            </Suspense>
          </AppLayout>
        }
      />
    </Routes>
  );
}
