type BadgeTone = "good" | "warning" | "danger" | "neutral";

interface StatusBadgeProps {
  label: string;
  tone?: BadgeTone;
}

const toneClasses: Record<BadgeTone, string> = {
  good: "border-emerald-300/80 bg-gradient-to-r from-emerald-50 to-cyan-50 text-emerald-800 shadow-xs",
  warning: "border-amber-300/80 bg-amber-50 text-amber-900 shadow-xs",
  danger: "border-rose-300/80 bg-rose-50 text-rose-800 shadow-xs",
  neutral: "border-slate-200 bg-white/90 text-ink-muted shadow-xs",
};

export function StatusBadge({ label, tone = "neutral" }: StatusBadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold tracking-tight transition-transform duration-200 hover:scale-[1.03] ${toneClasses[tone]}`}
    >
      {label}
    </span>
  );
}
