import type { AqiSeverity, StagnationRisk } from "../types/environment";

export const SEVERITY_META: Record<
  AqiSeverity,
  {
    label: string;
    badgeTone: "good" | "warning" | "danger" | "neutral";
    accentClass: string;
    summary: string;
  }
> = {
  Good: {
    label: "Good (0–50)",
    badgeTone: "good",
    accentClass: "text-emerald-700",
    summary: "Air quality is satisfactory with minimal pollution risk.",
  },
  Moderate: {
    label: "Moderate (51–100)",
    badgeTone: "warning",
    accentClass: "text-amber-700",
    summary: "Acceptable for most, though unusually sensitive groups should monitor exertion.",
  },
  Sensitive: {
    label: "Unhealthy for Sensitive Groups (101–150)",
    badgeTone: "warning",
    accentClass: "text-orange-700",
    summary: "Children, elderly residents, and asthma/respiratory-sensitive groups should reduce prolonged outdoor exertion.",
  },
  Unhealthy: {
    label: "Unhealthy (151–200)",
    badgeTone: "danger",
    accentClass: "text-red-700",
    summary: "Everyone may experience respiratory irritation; move vigorous workouts indoors.",
  },
  VeryUnhealthy: {
    label: "Very Unhealthy (201–300)",
    badgeTone: "danger",
    accentClass: "text-purple-700",
    summary: "Severe smog conditions: minimize outdoor time, keep windows sealed, and run HEPA filtration.",
  },
  Hazardous: {
    label: "Hazardous (301+)",
    badgeTone: "danger",
    accentClass: "text-rose-900",
    summary: "Emergency pollution levels: stay indoors with filtration and use fitted N95/FFP2 masks if travel is unavoidable.",
  },
  Unavailable: {
    label: "Unavailable",
    badgeTone: "neutral",
    accentClass: "text-ink-muted",
    summary: "Live AQI value was not provided by the upstream station.",
  },
};

export const STAGNATION_TONE: Record<StagnationRisk, "good" | "warning" | "danger"> = {
  Low: "good",
  Moderate: "warning",
  High: "danger",
};
