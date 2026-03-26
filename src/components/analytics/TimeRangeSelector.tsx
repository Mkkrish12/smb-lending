"use client";

import type { TimeRange } from "@/lib/analytics-seed";

const OPTIONS: { value: TimeRange; label: string }[] = [
  { value: "30d", label: "Last 30 days" },
  { value: "3m",  label: "Last 3 months" },
  { value: "6m",  label: "Last 6 months" },
  { value: "all", label: "All time" },
];

export default function TimeRangeSelector({
  value,
  onChange,
}: {
  value: TimeRange;
  onChange: (v: TimeRange) => void;
}) {
  return (
    <div className="flex gap-1.5 p-1 rounded-xl bg-[var(--brand-slate)] bg-opacity-50 border border-[var(--brand-slate)]">
      {OPTIONS.map((opt) => (
        <button
          key={opt.value}
          type="button"
          onClick={() => onChange(opt.value)}
          className="h-8 px-3 rounded-lg text-xs font-semibold transition-all duration-150"
          style={
            value === opt.value
              ? { backgroundColor: "var(--brand-coral)", color: "#fff" }
              : { backgroundColor: "transparent", color: "var(--brand-navy)" }
          }
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}
