import { Layers } from "lucide-react";
import { Link, Route, Routes } from "react-router-dom";
import { AppLayout } from "./components/layout/AppLayout";
import { EmptyState } from "./components/ui/EmptyState";
import AdvisorPage from "./pages/AdvisorPage";
import AirQualityPage from "./pages/AirQualityPage";
import CommunityPage from "./pages/CommunityPage";
import DashboardPage from "./pages/DashboardPage";
import ImpactPage from "./pages/ImpactPage";
import IndoorGuidePage from "./pages/IndoorGuidePage";
import LandingPage from "./pages/LandingPage";
import OnboardingPage from "./pages/OnboardingPage";
import RoutinePlannerPage from "./pages/RoutinePlannerPage";
import SettingsPage from "./pages/SettingsPage";
import SustainabilityPage from "./pages/SustainabilityPage";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route
        path="/*"
        element={
          <AppLayout>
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
          </AppLayout>
        }
      />
    </Routes>
  );
}
