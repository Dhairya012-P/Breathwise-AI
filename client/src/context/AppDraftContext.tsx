import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { ApiClientError, fetchHealth } from "../api/client";
import type { HealthResponse } from "../types/api";
import type { PersonaPreset, UserProfileDraft } from "../types/domain";

const STORAGE_KEY = "breathewise_profile_draft_v1";

export const DEFAULT_PROFILE_DRAFT: UserProfileDraft = {
  displayName: "",
  personaPreset: "custom",
  location: {
    name: "",
    country: "",
    permissionPreference: "manual",
  },
  occupationType: "office_commuter",
  commute: {
    mode: "bus",
    oneWayKm: 8,
    daysPerWeek: 5,
  },
  household: {
    totalMembers: 3,
    hasChildrenUnder12: false,
    hasElderlyOver60: false,
    hasRespiratorySensitivity: false,
  },
  lifestyle: {
    outdoorExerciseFrequency: "weekly",
    preferredOutdoorTime: "early_morning",
    cookingFuel: "lpg_gas",
  },
  equipment: {
    hasHepaPurifier: false,
    purifierCount: 0,
    hasKitchenExhaust: true,
    hasN95Masks: false,
    hasIndoorPmMonitor: false,
  },
  constraints: [],
  onboardingCompleted: false,
};

export const PERSONA_PRESETS: Record<Exclude<PersonaPreset, "custom">, UserProfileDraft> = {
  student: {
    displayName: "Aarav (College Student)",
    personaPreset: "student",
    location: { name: "New Delhi", country: "India", permissionPreference: "manual" },
    occupationType: "student",
    commute: { mode: "motorcycle", oneWayKm: 12, daysPerWeek: 5 },
    household: {
      totalMembers: 2,
      hasChildrenUnder12: false,
      hasElderlyOver60: false,
      hasRespiratorySensitivity: false,
    },
    lifestyle: {
      outdoorExerciseFrequency: "daily",
      preferredOutdoorTime: "evening",
      cookingFuel: "lpg_gas",
    },
    equipment: {
      hasHepaPurifier: false,
      purifierCount: 0,
      hasKitchenExhaust: true,
      hasN95Masks: true,
      hasIndoorPmMonitor: false,
    },
    constraints: ["budget_conscious", "shared_apartment"],
    onboardingCompleted: true,
  },
  senior: {
    displayName: "Mrs. Verma (Senior Resident)",
    personaPreset: "senior",
    location: { name: "New Delhi", country: "India", permissionPreference: "manual" },
    occupationType: "retired",
    commute: { mode: "none", oneWayKm: 0, daysPerWeek: 0 },
    household: {
      totalMembers: 4,
      hasChildrenUnder12: true,
      hasElderlyOver60: true,
      hasRespiratorySensitivity: true,
    },
    lifestyle: {
      outdoorExerciseFrequency: "daily",
      preferredOutdoorTime: "early_morning",
      cookingFuel: "piped_gas",
    },
    equipment: {
      hasHepaPurifier: true,
      purifierCount: 1,
      hasKitchenExhaust: true,
      hasN95Masks: true,
      hasIndoorPmMonitor: false,
    },
    constraints: ["sensitive_lungs", "ground_floor_dust"],
    onboardingCompleted: true,
  },
  family: {
    displayName: "Sharma Household",
    personaPreset: "family",
    location: { name: "Lahore", country: "Pakistan", permissionPreference: "manual" },
    occupationType: "office_commuter",
    commute: { mode: "car_petrol", oneWayKm: 14, daysPerWeek: 5 },
    household: {
      totalMembers: 5,
      hasChildrenUnder12: true,
      hasElderlyOver60: true,
      hasRespiratorySensitivity: false,
    },
    lifestyle: {
      outdoorExerciseFrequency: "weekly",
      preferredOutdoorTime: "midday",
      cookingFuel: "piped_gas",
    },
    equipment: {
      hasHepaPurifier: true,
      purifierCount: 2,
      hasKitchenExhaust: true,
      hasN95Masks: true,
      hasIndoorPmMonitor: true,
    },
    constraints: ["school_run_morning"],
    onboardingCompleted: true,
  },
};

interface AppDraftContextValue {
  profile: UserProfileDraft;
  saveProfile: (next: UserProfileDraft) => void;
  applyPreset: (preset: Exclude<PersonaPreset, "custom">) => void;
  resetProfile: () => void;
  health: HealthResponse | null;
  healthLoading: boolean;
  healthError: string | null;
  refreshHealth: () => Promise<void>;
}

const AppDraftContext = createContext<AppDraftContextValue | undefined>(undefined);

function loadStoredProfile(): UserProfileDraft {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROFILE_DRAFT;
    return { ...DEFAULT_PROFILE_DRAFT, ...JSON.parse(raw) } as UserProfileDraft;
  } catch {
    return DEFAULT_PROFILE_DRAFT;
  }
}

export function AppDraftProvider({ children }: { children: ReactNode }) {
  const [profile, setProfile] = useState<UserProfileDraft>(loadStoredProfile);
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [healthLoading, setHealthLoading] = useState(true);
  const [healthError, setHealthError] = useState<string | null>(null);

  const saveProfile = useCallback((next: UserProfileDraft) => {
    setProfile(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota errors in restricted browsing modes
    }
  }, []);

  const applyPreset = useCallback(
    (preset: Exclude<PersonaPreset, "custom">) => {
      saveProfile(PERSONA_PRESETS[preset]);
    },
    [saveProfile]
  );

  const resetProfile = useCallback(() => {
    setProfile(DEFAULT_PROFILE_DRAFT);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  }, []);

  const refreshHealth = useCallback(async () => {
    setHealthLoading(true);
    setHealthError(null);
    try {
      const data = await fetchHealth();
      setHealth(data);
    } catch (err) {
      setHealthError(
        err instanceof ApiClientError
          ? err.message
          : "Unable to reach backend health endpoint."
      );
      setHealth(null);
    } finally {
      setHealthLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshHealth();
  }, [refreshHealth]);

  return (
    <AppDraftContext.Provider
      value={{
        profile,
        saveProfile,
        applyPreset,
        resetProfile,
        health,
        healthLoading,
        healthError,
        refreshHealth,
      }}
    >
      {children}
    </AppDraftContext.Provider>
  );
}

export function useAppDraft() {
  const ctx = useContext(AppDraftContext);
  if (!ctx) {
    throw new Error("useAppDraft must be used inside AppDraftProvider");
  }
  return ctx;
}
