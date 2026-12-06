import { ArrowLeft, ArrowRight, Check, MapPin, Search, Sparkles } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { searchLocations } from "../api/client";
import { Card } from "../components/ui/Card";
import { PageHeader } from "../components/ui/PageHeader";
import { StatusBadge } from "../components/ui/StatusBadge";
import { PERSONA_PRESETS, useAppDraft } from "../context/AppDraftContext";
import type { CommuteMode, CookingFuel, OccupationType, UserProfileDraft } from "../types/domain";
import type { LocationSearchResult } from "../types/environment";

const STEPS = [
  "Location & Access",
  "Household & Health",
  "Occupation & Commute",
  "Home Equipment",
];

const CONSTRAINT_OPTIONS = [
  { id: "budget_conscious", label: "Budget-conscious options preferred" },
  { id: "no_metro_access", label: "No reliable metro/rail nearby" },
  { id: "ground_floor_dust", label: "High roadside / ground-floor dust" },
  { id: "school_run_morning", label: "Fixed morning school commute" },
  { id: "shared_apartment", label: "Shared apartment / limited room control" },
];

export default function OnboardingPage() {
  const { profile, profileSyncStatus, saveProfile, applyPreset } = useAppDraft();
  const [draft, setDraft] = useState<UserProfileDraft>(profile);
  const [step, setStep] = useState(0);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [cityMatches, setCityMatches] = useState<LocationSearchResult[]>([]);
  const [citySearching, setCitySearching] = useState(false);
  const [saving, setSaving] = useState(false);
  const navigate = useNavigate();

  const handleCityLookup = async () => {
    const q = draft.location.name.trim();
    if (q.length < 2) {
      setValidationError("Enter at least 2 characters in City or District to search.");
      return;
    }
    setValidationError(null);
    setCitySearching(true);
    try {
      const results = await searchLocations(q);
      setCityMatches(results);
      if (results.length === 0) {
        setValidationError(`No matching localities found for "${q}".`);
      }
    } catch {
      setValidationError("Could not search cities right now; you can still continue manually.");
    } finally {
      setCitySearching(false);
    }
  };

  const handleApplyPreset = async (key: keyof typeof PERSONA_PRESETS) => {
    await applyPreset(key);
    setDraft(PERSONA_PRESETS[key]);
    setValidationError(null);
  };

  const handleNext = () => {
    setValidationError(null);
    if (step === 0 && draft.location.name.trim().length < 2) {
      setValidationError("Please enter a city or locality name (or choose a demo preset above).");
      return;
    }
    setStep((prev) => Math.min(prev + 1, STEPS.length - 1));
  };

  const handleFinish = async () => {
    if (draft.location.name.trim().length < 2) {
      setStep(0);
      setValidationError("Location name is required before saving your profile.");
      return;
    }
    setSaving(true);
    await saveProfile({ ...draft, onboardingCompleted: true });
    setSaving(false);
    navigate("/dashboard");
  };

  const toggleConstraint = (id: string) => {
    setDraft((prev) => ({
      ...prev,
      constraints: prev.constraints.includes(id)
        ? prev.constraints.filter((c) => c !== id)
        : [...prev.constraints, id],
    }));
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Personalization Setup"
        title="Tailor BreatheWise to Your Household"
        description="Your answers ensure recommendations adapt to your commute, family members, and indoor equipment. We collect only minimal lifestyle context—no exact street addresses."
        actions={
          <StatusBadge
            label={
              profileSyncStatus === "synced"
                ? "Synced to MongoDB"
                : profileSyncStatus === "syncing"
                  ? "Saving..."
                  : "Local Draft"
            }
            tone={profileSyncStatus === "synced" ? "good" : "neutral"}
          />
        }
      />

      {/* Quick Presets */}
      <Card
        padding="sm"
        className="border-brand-200/80 bg-gradient-to-r from-brand-50/90 via-white to-emeraldAir-50/70"
      >
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div className="flex items-center gap-2 text-xs font-semibold text-brand-900">
            <Sparkles className="h-4 w-4 text-brand-600" aria-hidden="true" />
            <span>Quick-fill contrasting demo personas to test personalization:</span>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => handleApplyPreset("student")}
              className="rounded-xl border border-brand-200 bg-white px-3.5 py-1.5 text-xs font-bold text-brand-800 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-brand-400 hover:bg-brand-50 hover:shadow-md"
            >
              Aarav (Student)
            </button>
            <button
              type="button"
              onClick={() => handleApplyPreset("senior")}
              className="rounded-xl border border-brand-200 bg-white px-3.5 py-1.5 text-xs font-bold text-brand-800 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-brand-400 hover:bg-brand-50 hover:shadow-md"
            >
              Mrs. Verma (Senior)
            </button>
            <button
              type="button"
              onClick={() => handleApplyPreset("family")}
              className="rounded-xl border border-brand-200 bg-white px-3.5 py-1.5 text-xs font-bold text-brand-800 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-brand-400 hover:bg-brand-50 hover:shadow-md"
            >
              Sharma Family
            </button>
          </div>
        </div>
      </Card>

      {/* Step Progress */}
      <nav aria-label="Onboarding steps" className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        {STEPS.map((label, idx) => {
          const active = idx === step;
          const done = idx < step;
          return (
            <button
              key={label}
              type="button"
              onClick={() => setStep(idx)}
              className={`flex items-center gap-2.5 rounded-xl border px-3.5 py-3 text-left text-xs font-bold transition-all duration-200 ${
                active
                  ? "border-transparent bg-gradient-to-r from-brand-600 to-emeraldAir-600 text-white shadow-btn-3d -translate-y-0.5"
                  : done
                    ? "border-emerald-200 bg-emerald-50/90 text-emerald-900 shadow-xs hover:-translate-y-0.5"
                    : "border-white/80 bg-white/90 text-ink-muted shadow-xs hover:-translate-y-0.5 hover:border-brand-200"
              }`}
            >
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-current text-[11px]">
                {done ? <Check className="h-3 w-3" /> : idx + 1}
              </span>
              <span className="truncate">{label}</span>
            </button>
          );
        })}
      </nav>

      {/* Active Step Form */}
      <Card key={step} className="animate-fade-up">
        {validationError && (
          <div
            role="alert"
            className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800"
          >
            {validationError}
          </div>
        )}

        {step === 0 && (
          <div className="space-y-4">
            <h2 className="font-display text-lg font-bold text-ink">
              Step 1: Location & Profile Name
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block text-sm">
                <span className="font-semibold text-ink">Profile Nickname (optional)</span>
                <input
                  type="text"
                  value={draft.displayName}
                  onChange={(e) => setDraft({ ...draft, displayName: e.target.value })}
                  placeholder="e.g., Home Household"
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm shadow-xs transition focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200"
                />
              </label>

              <label className="block text-sm">
                <span className="font-semibold text-ink">City or District *</span>
                <div className="mt-1.5 flex gap-2">
                  <div className="relative flex-1">
                    <MapPin className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-brand-600" />
                    <input
                      type="text"
                      value={draft.location.name}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          location: { ...draft.location, name: e.target.value },
                        })
                      }
                      placeholder="e.g., New Delhi, Lahore, London"
                      className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-3.5 text-sm shadow-xs transition focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleCityLookup()}
                    disabled={citySearching}
                    className="btn-3d-secondary shrink-0 !px-3 !py-2 !text-xs"
                  >
                    <Search className="h-3.5 w-3.5" aria-hidden="true" />
                    {citySearching ? "..." : "Verify"}
                  </button>
                </div>
                {cityMatches.length > 0 && (
                  <ul className="mt-2 divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white shadow-sm">
                    {cityMatches.map((m) => (
                      <li key={m.id}>
                        <button
                          type="button"
                          onClick={() => {
                            setDraft({
                              ...draft,
                              location: {
                                ...draft.location,
                                name: m.name,
                                country: m.country,
                                latitude: m.latitude,
                                longitude: m.longitude,
                                timezone: m.timezone,
                              },
                            });
                            setCityMatches([]);
                          }}
                          className="flex w-full items-center justify-between px-3 py-2 text-left text-xs hover:bg-brand-50"
                        >
                          <span className="font-semibold text-ink">
                            {m.name}
                            {m.admin1 ? `, ${m.admin1}` : ""} ({m.country})
                          </span>
                          <span className="font-mono text-ink-subtle">
                            {m.latitude.toFixed(2)}, {m.longitude.toFixed(2)}
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </label>

              <label className="block text-sm">
                <span className="font-semibold text-ink">Country (optional)</span>
                <input
                  type="text"
                  value={draft.location.country}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      location: { ...draft.location, country: e.target.value },
                    })
                  }
                  placeholder="e.g., India"
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm shadow-xs transition focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200"
                />
              </label>

              <label className="block text-sm">
                <span className="font-semibold text-ink">Location Input Preference</span>
                <select
                  value={draft.location.permissionPreference}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      location: {
                        ...draft.location,
                        permissionPreference: e.target.value as "manual" | "geolocation",
                      },
                    })
                  }
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm shadow-xs transition focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200"
                >
                  <option value="manual">Manual city/area search (no GPS required)</option>
                  <option value="geolocation">Allow browser geolocation when available</option>
                </select>
              </label>
            </div>
          </div>
        )}

        {step === 1 && (
          <div className="space-y-4">
            <h2 className="font-display text-lg font-bold text-ink">
              Step 2: Household Composition & Sensitivity
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block text-sm">
                <span className="font-semibold text-ink">Household Members</span>
                <input
                  type="number"
                  min={1}
                  max={20}
                  value={draft.household.totalMembers}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      household: {
                        ...draft.household,
                        totalMembers: Math.max(1, Number(e.target.value) || 1),
                      },
                    })
                  }
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm shadow-xs"
                />
              </label>

              <label className="block text-sm">
                <span className="font-semibold text-ink">Primary Cooking Fuel</span>
                <select
                  value={draft.lifestyle.cookingFuel}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      lifestyle: {
                        ...draft.lifestyle,
                        cookingFuel: e.target.value as CookingFuel,
                      },
                    })
                  }
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm shadow-xs"
                >
                  <option value="lpg_gas">LPG Cylinder Gas</option>
                  <option value="piped_gas">Piped Natural Gas</option>
                  <option value="electric_induction">Electric / Induction</option>
                  <option value="biomass_solid">Biomass / Wood / Solid Fuel</option>
                </select>
              </label>
            </div>

            <div className="grid gap-3 pt-2 sm:grid-cols-3">
              {[
                { key: "hasChildrenUnder12", label: "Children under 12 at home" },
                { key: "hasElderlyOver60", label: "Adults over 60 at home" },
                {
                  key: "hasRespiratorySensitivity",
                  label: "Asthma or respiratory sensitivity",
                },
              ].map((item) => {
                const k = item.key as keyof typeof draft.household;
                const checked = Boolean(draft.household[k]);
                return (
                  <label
                    key={item.key}
                    className={`flex cursor-pointer items-center gap-2.5 rounded-xl border p-3.5 text-sm font-medium transition-all duration-200 ${
                      checked
                        ? "border-brand-500 bg-brand-50/80 text-brand-900 shadow-sm"
                        : "border-slate-200 bg-white hover:border-brand-200"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          household: { ...draft.household, [k]: e.target.checked },
                        })
                      }
                      className="h-4 w-4 rounded text-brand-600"
                    />
                    <span>{item.label}</span>
                  </label>
                );
              })}
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <h2 className="font-display text-lg font-bold text-ink">
              Step 3: Occupation, Commute & Outdoor Routine
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block text-sm">
                <span className="font-semibold text-ink">Occupation / Daily Role</span>
                <select
                  value={draft.occupationType}
                  onChange={(e) =>
                    setDraft({ ...draft, occupationType: e.target.value as OccupationType })
                  }
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm shadow-xs"
                >
                  <option value="student">Student</option>
                  <option value="office_commuter">Office / Daily Commuter</option>
                  <option value="remote_worker">Remote / Work from Home</option>
                  <option value="outdoor_worker">Outdoor Worker</option>
                  <option value="homemaker">Homemaker</option>
                  <option value="retired">Retired / Senior Citizen</option>
                </select>
              </label>

              <label className="block text-sm">
                <span className="font-semibold text-ink">Primary Commute Mode</span>
                <select
                  value={draft.commute.mode}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      commute: { ...draft.commute, mode: e.target.value as CommuteMode },
                    })
                  }
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm shadow-xs"
                >
                  <option value="car_petrol">Solo Petrol Car</option>
                  <option value="car_diesel">Solo Diesel Car</option>
                  <option value="motorcycle">Motorcycle / Scooter</option>
                  <option value="bus">Public Bus</option>
                  <option value="metro_train">Metro / Electric Rail</option>
                  <option value="carpool">Carpool</option>
                  <option value="cycle_walk">Cycling / Walking</option>
                  <option value="none">Minimal / No Daily Commute</option>
                </select>
              </label>

              <label className="block text-sm">
                <span className="font-semibold text-ink">One-Way Commute Distance (km)</span>
                <input
                  type="number"
                  min={0}
                  max={200}
                  value={draft.commute.oneWayKm}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      commute: {
                        ...draft.commute,
                        oneWayKm: Math.max(0, Number(e.target.value) || 0),
                      },
                    })
                  }
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm shadow-xs"
                />
              </label>

              <label className="block text-sm">
                <span className="font-semibold text-ink">Preferred Outdoor Activity Window</span>
                <select
                  value={draft.lifestyle.preferredOutdoorTime}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      lifestyle: {
                        ...draft.lifestyle,
                        preferredOutdoorTime: e.target.value as
                          | "early_morning"
                          | "midday"
                          | "evening",
                      },
                    })
                  }
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm shadow-xs"
                >
                  <option value="early_morning">Early Morning (5–8 AM)</option>
                  <option value="midday">Midday / Afternoon (12–4 PM)</option>
                  <option value="evening">Evening (5–8 PM)</option>
                </select>
              </label>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-5">
            <h2 className="font-display text-lg font-bold text-ink">
              Step 4: Available Indoor Equipment & Constraints
            </h2>

            <div className="grid gap-3 sm:grid-cols-2">
              {[
                { key: "hasHepaPurifier", label: "HEPA Air Purifier at home" },
                { key: "hasKitchenExhaust", label: "Vented kitchen exhaust fan / hood" },
                { key: "hasN95Masks", label: "Well-fitted N95 / FFP2 masks" },
                { key: "hasIndoorPmMonitor", label: "Indoor PM2.5 air monitor" },
              ].map((item) => {
                const k = item.key as keyof typeof draft.equipment;
                const checked = Boolean(draft.equipment[k]);
                return (
                  <label
                    key={item.key}
                    className={`flex cursor-pointer items-center gap-2.5 rounded-xl border p-3.5 text-sm font-medium transition-all duration-200 ${
                      checked
                        ? "border-brand-500 bg-brand-50/80 text-brand-900 shadow-sm"
                        : "border-slate-200 bg-white hover:border-brand-200"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          equipment: {
                            ...draft.equipment,
                            [k]: e.target.checked,
                            ...(k === "hasHepaPurifier"
                              ? {
                                  purifierCount: e.target.checked
                                    ? Math.max(1, draft.equipment.purifierCount)
                                    : 0,
                                }
                              : {}),
                          },
                        })
                      }
                      className="h-4 w-4 rounded text-brand-600"
                    />
                    <span>{item.label}</span>
                  </label>
                );
              })}
            </div>

            <div>
              <p className="text-sm font-semibold text-ink">Constraints & Practical Context</p>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {CONSTRAINT_OPTIONS.map((c) => {
                  const active = draft.constraints.includes(c.id);
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => toggleConstraint(c.id)}
                      className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all duration-200 ${
                        active
                          ? "border-transparent bg-gradient-to-r from-brand-600 to-emeraldAir-600 text-white shadow-sm"
                          : "border-slate-200 bg-white text-ink-muted hover:-translate-y-0.5 hover:border-brand-300"
                      }`}
                    >
                      {c.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Wizard Controls */}
        <div className="mt-8 flex items-center justify-between border-t border-slate-200/80 pt-5">
          <button
            type="button"
            onClick={() => setStep((s) => Math.max(0, s - 1))}
            disabled={step === 0}
            className="btn-3d-secondary !px-4 !py-2 disabled:pointer-events-none disabled:opacity-40"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Previous
          </button>

          {step < STEPS.length - 1 ? (
            <button type="button" onClick={handleNext} className="btn-3d-primary">
              Next Step
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          ) : (
            <button
              type="button"
              disabled={saving}
              onClick={() => void handleFinish()}
              className="btn-3d-primary"
            >
              {saving ? "Saving to MongoDB..." : "Save Profile & Open Dashboard"}
              <Check className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>
      </Card>
    </div>
  );
}
