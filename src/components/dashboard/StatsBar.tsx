import * as React from "react";

type Stat = {
  label: string;
  value: string;
  colorVar: string;
};

export default function StatsBar({ stats }: { stats: Stat[] }) {
  return (
    <div className="flex gap-4">
      {stats.map((stat) => (
        <div
          key={stat.label}
          className="flex-1 border border-[var(--brand-slate)] bg-white/75 rounded-2xl shadow-[0_2px_12px_rgba(15,31,61,0.06)] px-5 py-4"
        >
          <div className="text-xs font-semibold text-[var(--brand-muted)]">
            {stat.label}
          </div>
          <div
            className="font-display text-3xl font-bold mt-1"
            style={{ color: stat.colorVar }}
          >
            {stat.value}
          </div>
        </div>
      ))}
    </div>
  );
}

