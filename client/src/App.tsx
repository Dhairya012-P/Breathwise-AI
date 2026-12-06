import { Layers } from "lucide-react";
import { Link, Route, Routes } from "react-router-dom";
import { AppLayout } from "./components/layout/AppLayout";
import { EmptyState } from "./components/ui/EmptyState";
import AdvisorPage from "./pages/AdvisorPage";
import AirQualityPage from "./pages/AirQualityPage";
import DashboardPage from "./pages/DashboardPage";
import IndoorGuidePage from "./pages/IndoorGuidePage";
import LandingPage from "./pages/LandingPage";
import OnboardingPage from "./pages/OnboardingPage";
import RoutinePlannerPage from "./pages/RoutinePlannerPage";

function ChunkPlaceholder({
  title,
  chunkLabel,
  description,
}: {
  title: string;
  chunkLabel: string;
  description: string;
}) {
  return (
    <EmptyState
      title={`${title} (${chunkLabel})`}
      description={description}
      icon={<Layers className="h-8 w-8 text-brand-700" aria-hidden="true" />}
      action={
        <Link to="/dashboard" className="btn-3d-primary">
          Back to Dashboard
        </Link>
      }
    />
  );
}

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
              <Route
                path="/sustainability"
                element={
                  <ChunkPlaceholder
                    title="Sustainability & Low-Emission Swaps"
                    chunkLabel="Coming next in Chunk 2.3"
                    description="Localized commuting, energy, and waste-avoidance alternatives."
                  />
                }
              />
              <Route
                path="/impact"
                element={
                  <ChunkPlaceholder
                    title="Impact Calculator & Dashboard"
                    chunkLabel="Coming next in Chunk 2.3"
                    description="Transparent separation of emissions avoided, indoor AQ improvement, and personal exposure."
                  />
                }
              />
              <Route
                path="/community"
                element={
                  <ChunkPlaceholder
                    title="Community Engagement"
                    chunkLabel="Coming next in Chunk 2.3"
                    description="Local clean-air challenges, aggregate progress, and winter smog education."
                  />
                }
              />
              <Route
                path="/settings"
                element={
                  <ChunkPlaceholder
                    title="Settings & Privacy Controls"
                    chunkLabel="Coming next in Chunk 2.3"
                    description="Profile export/delete controls and live backend health diagnostics."
                  />
                }
              />
              <Route
                path="*"
                element={
                  <ChunkPlaceholder
                    title="Route Not Found"
                    chunkLabel="404"
                    description="Return to the dashboard or open a section from the navigation rail."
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
