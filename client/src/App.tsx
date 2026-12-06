import { Layers } from "lucide-react";
import { Link, Route, Routes } from "react-router-dom";
import { AppLayout } from "./components/layout/AppLayout";
import { EmptyState } from "./components/ui/EmptyState";
import LandingPage from "./pages/LandingPage";
import OnboardingPage from "./pages/OnboardingPage";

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
        <Link
          to="/onboarding"
          className="inline-flex items-center rounded-xl bg-brand-700 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-800"
        >
          Configure Profile Draft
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
              <Route
                path="/dashboard"
                element={
                  <ChunkPlaceholder
                    title="Main Dashboard"
                    chunkLabel="Coming next in Chunk 2.2"
                    description="Atmospheric summary, active household snapshot, and quick action shortcuts."
                  />
                }
              />
              <Route
                path="/air-quality"
                element={
                  <ChunkPlaceholder
                    title="Air Quality Details"
                    chunkLabel="Coming next in Chunk 2.2"
                    description="Location search, PM2.5/PM10/weather breakdowns, EPA scale reference, and trend chart."
                  />
                }
              />
              <Route
                path="/advisor"
                element={
                  <ChunkPlaceholder
                    title="Personalized GenAI Advisor"
                    chunkLabel="Coming next in Chunk 2.2"
                    description="Context-aware structured recommendations and multi-turn Q&A."
                  />
                }
              />
              <Route
                path="/routine"
                element={
                  <ChunkPlaceholder
                    title="Smart Daily Routine Planner"
                    chunkLabel="Coming next in Chunk 2.2"
                    description="Morning, midday, evening, and night protection schedules."
                  />
                }
              />
              <Route
                path="/indoor"
                element={
                  <ChunkPlaceholder
                    title="Indoor Air Quality Guide"
                    chunkLabel="Coming next in Chunk 2.2"
                    description="Evidence-graded indoor actions (Strong, Conditional, Limited) and myth checks."
                  />
                }
              />
              <Route
                path="/sustainability"
                element={
                  <ChunkPlaceholder
                    title="Sustainability & Low-Emission Swaps"
                    chunkLabel="Coming in Chunk 2.3"
                    description="Localized commuting, energy, and waste-avoidance alternatives."
                  />
                }
              />
              <Route
                path="/impact"
                element={
                  <ChunkPlaceholder
                    title="Impact Calculator & Dashboard"
                    chunkLabel="Coming in Chunk 2.3"
                    description="Transparent separation of emissions avoided, indoor AQ improvement, and personal exposure."
                  />
                }
              />
              <Route
                path="/community"
                element={
                  <ChunkPlaceholder
                    title="Community Engagement"
                    chunkLabel="Coming in Chunk 2.3"
                    description="Local clean-air challenges, aggregate progress, and winter smog education."
                  />
                }
              />
              <Route
                path="/settings"
                element={
                  <ChunkPlaceholder
                    title="Settings & Privacy Controls"
                    chunkLabel="Coming in Chunk 2.3"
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
                    description="Return to profile setup or open one of the workspace sections from the sidebar."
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
