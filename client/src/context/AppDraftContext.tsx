import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import {
  ApiClientError,
  applyProfilePresetApi,
  deleteProfileApi,
  exportProfileApi,
  fetchCurrentEnvironment,
  fetchHealth,
  fetchProfile,
  saveProfileApi,
} from "../api/client";
import type { HealthResponse } from "../types/api";
import type { PersonaPreset, UserProfileDraft } from "../types/domain";
import type { EnvironmentalReport } from "../types/environment";

const STORAGE_KEY = "breathewise_profile_draft_v1";
const CLIENT_ID_KEY = "breathewise_client_id_v1";

export type ProfileSyncStatus = "synced" | "syncing" | "local-only";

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
    location: {
      name: "New Delhi",
      country: "India",
      latitude: 28.61,
      longitude: 77.21,
      timezone: "Asia/Kolkata",
      permissionPreference: "manual",
    },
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
    location: {
      name: "New Delhi",
      country: "India",
      latitude: 28.61,
      longitude: 77.21,
      timezone: "Asia/Kolkata",
      permissionPreference: "manual",
    },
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
    location: {
      name: "Lahore",
      country: "Pakistan",
      latitude: 31.52,
      longitude: 74.36,
      timezone: "Asia/Karachi",
      permissionPreference: "manual",
    },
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
  clientId: string;
  profile: UserProfileDraft;
  profileSyncStatus: ProfileSyncStatus;
  profileSyncError: string | null;
  saveProfile: (next: UserProfileDraft) => Promise<void>;
  selectLocation: (loc: {
    name: string;
    country: string;
    latitude: number;
    longitude: number;
    timezone?: string;
    permissionPreference?: "manual" | "geolocation";
  }) => Promise<void>;
  applyPreset: (preset: Exclude<PersonaPreset, "custom">) => Promise<void>;
  resetProfile: () => Promise<void>;
  exportProfileJson: () => Promise<unknown>;
  health: HealthResponse | null;
  healthLoading: boolean;
  healthError: string | null;
  refreshHealth: () => Promise<void>;
  envReport: EnvironmentalReport | null;
  envLoading: boolean;
  envError: string | null;
  refreshEnvironment: () => Promise<void>;
}

const AppDraftContext = createContext<AppDraftContextValue | undefined>(undefined);

function getOrCreateClientId(): string {
  try {
    const existing = localStorage.getItem(CLIENT_ID_KEY);
    if (existing && /^[a-zA-Z0-9_-]{8,80}$/.test(existing)) {
      return existing;
    }
    const generated =
      typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
        ? `bw_${crypto.randomUUID()}`
        : `bw_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
    localStorage.setItem(CLIENT_ID_KEY, generated);
    return generated;
  } catch {
    return `bw_session_${Date.now().toString(36)}`;
  }
}

function loadStoredProfile(): UserProfileDraft {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROFILE_DRAFT;
    return { ...DEFAULT_PROFILE_DRAFT, ...JSON.parse(raw) } as UserProfileDraft;
  } catch {
    return DEFAULT_PROFILE_DRAFT;
  }
}

function persistLocal(profile: UserProfileDraft) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
  } catch {
    // Ignore storage quota errors
  }
}

export function AppDraftProvider({ children }: { children: ReactNode }) {
  const [clientId] = useState<string>(getOrCreateClientId);
  const [profile, setProfile] = useState<UserProfileDraft>(loadStoredProfile);
  const [profileSyncStatus, setProfileSyncStatus] = useState<ProfileSyncStatus>("local-only");
  const [profileSyncError, setProfileSyncError] = useState<string | null>(null);

  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [healthLoading, setHealthLoading] = useState(true);
  const [healthError, setHealthError] = useState<string | null>(null);

  const [envReport, setEnvReport] = useState<EnvironmentalReport | null>(null);
  const [envLoading, setEnvLoading] = useState(false);
  const [envError, setEnvError] = useState<string | null>(null);

  // Hydrate persisted profile from MongoDB on mount if present
  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const remote = await fetchProfile(clientId);
        if (!active) return;
        if (remote) {
          const merged: UserProfileDraft = { ...DEFAULT_PROFILE_DRAFT, ...remote };
          setProfile(merged);
          persistLocal(merged);
          setProfileSyncStatus("synced");
        }
      } catch {
        // Keep local draft silently if backend is temporarily unreachable
      }
    })();
    return () => {
      active = false;
    };
  }, [clientId]);

  const saveProfile = useCallback(
    async (next: UserProfileDraft) => {
      setProfile(next);
      persistLocal(next);
      setProfileSyncError(null);

      if (next.location.name.trim().length < 2) {
        setProfileSyncStatus("local-only");
        return;
      }

      setProfileSyncStatus("syncing");
      try {
        const saved = await saveProfileApi(clientId, next);
        const merged: UserProfileDraft = { ...DEFAULT_PROFILE_DRAFT, ...saved };
        setProfile(merged);
        persistLocal(merged);
        setProfileSyncStatus("synced");
      } catch (err) {
        setProfileSyncStatus("local-only");
        setProfileSyncError(
          err instanceof ApiClientError
            ? err.message
            : "Saved locally; MongoDB sync failed."
        );
      }
    },
    [clientId]
  );

  const selectLocation = useCallback(
    async (loc: {
      name: string;
      country: string;
      latitude: number;
      longitude: number;
      timezone?: string;
      permissionPreference?: "manual" | "geolocation";
    }) => {
      await saveProfile({
        ...profile,
        location: {
          name: loc.name,
          country: loc.country,
          latitude: loc.latitude,
          longitude: loc.longitude,
          timezone: loc.timezone,
          permissionPreference: loc.permissionPreference ?? profile.location.permissionPreference,
        },
      });
    },
    [profile, saveProfile]
  );

  const applyPreset = useCallback(
    async (preset: Exclude<PersonaPreset, "custom">) => {
      const localPreset = PERSONA_PRESETS[preset];
      setProfile(localPreset);
      persistLocal(localPreset);
      setProfileSyncError(null);
      setProfileSyncStatus("syncing");
      try {
        const saved = await applyProfilePresetApi(clientId, preset);
        const merged: UserProfileDraft = { ...DEFAULT_PROFILE_DRAFT, ...saved };
        setProfile(merged);
        persistLocal(merged);
        setProfileSyncStatus("synced");
      } catch (err) {
        setProfileSyncStatus("local-only");
        setProfileSyncError(
          err instanceof ApiClientError
            ? err.message
            : "Applied locally; MongoDB sync failed."
        );
      }
    },
    [clientId]
  );

  const resetProfile = useCallback(async () => {
    setProfileSyncError(null);
    try {
      await deleteProfileApi(clientId);
    } catch (err) {
      if (!(err instanceof ApiClientError && err.status === 404)) {
        setProfileSyncError(
          err instanceof ApiClientError ? err.message : "Could not delete remote profile."
        );
      }
    }
    setProfile(DEFAULT_PROFILE_DRAFT);
    setEnvReport(null);
    setEnvError(null);
    setProfileSyncStatus("local-only");
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  }, [clientId]);

  const exportProfileJson = useCallback(async () => {
    try {
      return await exportProfileApi(clientId);
    } catch {
      return {
        exportedAt: new Date().toISOString(),
        source: "local-browser-draft",
        profile,
      };
    }
  }, [clientId, profile]);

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

  const refreshEnvironment = useCallback(async () => {
    const { latitude, longitude, name, country } = profile.location;
    if (typeof latitude !== "number" || typeof longitude !== "number") {
      setEnvReport(null);
      setEnvError(null);
      return;
    }

    setEnvLoading(true);
    setEnvError(null);
    try {
      const report = await fetchCurrentEnvironment({
        lat: latitude,
        lon: longitude,
        name: name || undefined,
        country: country || undefined,
      });
      setEnvReport(report);
    } catch (err) {
      setEnvError(
        err instanceof ApiClientError
          ? err.message
          : "Failed to fetch live environmental telemetry."
      );
      setEnvReport(null);
    } finally {
      setEnvLoading(false);
    }
  }, [profile.location]);

  useEffect(() => {
    void refreshHealth();
  }, [refreshHealth]);

  useEffect(() => {
    void refreshEnvironment();
  }, [refreshEnvironment]);

  return (
    <AppDraftContext.Provider
      value={{
        clientId,
        profile,
        profileSyncStatus,
        profileSyncError,
        saveProfile,
        selectLocation,
        applyPreset,
        resetProfile,
        exportProfileJson,
        health,
        healthLoading,
        healthError,
        refreshHealth,
        envReport,
        envLoading,
        envError,
        refreshEnvironment,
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
