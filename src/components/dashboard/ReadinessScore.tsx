import * as React from "react";

function getColor(readiness: number) {
  if (readiness >= 85) return "var(--stage-ready)";
  if (readiness >= 60) return "var(--brand-amber)";
  return "var(--brand-coral)";
}

export default function ReadinessScore({ readiness }: { readiness: number }) {
  const color = getColor(readiness);

  return (
    <div className="mt-3">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-[var(--brand-muted)]">Readiness</span>
        <span className="font-display text-sm font-bold text-[var(--brand-navy)]">
          {readiness}%
        </span>
      </div>
      <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-[var(--brand-slate)]">
        <div
          className="h-full rounded-full transition-[width] duration-700 ease-out"
          style={{
            width: `${Math.max(0, Math.min(100, readiness))}%`,
            backgroundColor: color,
          }}
        />
      </div>
      <div className="mt-2 flex items-center gap-2">
        <div
          className="h-2 w-2 rounded-sm"
          style={{ backgroundColor: color, boxShadow: "0 0 0 3px rgba(0,0,0,0.03)" }}
        />
        <div className="text-xs text-[var(--brand-muted)] leading-tight">
          {readiness >= 85 ? "Hit improvement targets" : "Keep building momentum"}
        </div>
      </div>
    </div>
  );
}

