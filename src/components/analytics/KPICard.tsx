"use client";

import * as React from "react";

type Props = {
  label: string;
  value: string;
  trend: number; // % change, positive = up
  icon: React.ReactNode;
  accentColor: string; // e.g. "#FF6B4A"
  index?: number;
};

export default function KPICard({ label, value, trend, icon, accentColor, index = 0 }: Props) {
  const isPositive = trend >= 0;
  const trendColor = isPositive ? "#00C896" : "#FF6B4A";
  const trendArrow = isPositive ? "↑" : "↓";

  return (
    <div
      className="card-enter rounded-2xl border border-[var(--brand-slate)] bg-white/90 p-5 shadow-[0_2px_12px_rgba(15,31,61,0.06)]"
      style={{ "--i": index } as React.CSSProperties}
    >
      <div className="flex items-start justify-between gap-3">
        <div
          className="h-10 w-10 rounded-xl flex items-center justify-center text-white shrink-0"
          style={{ backgroundColor: accentColor }}
        >
          {icon}
        </div>
        <span
          className="text-xs font-semibold px-2 py-0.5 rounded-full"
          style={{
            color: trendColor,
            backgroundColor: `${trendColor}18`,
          }}
        >
          {trendArrow} {Math.abs(trend)}%
        </span>
      </div>

      <div className="mt-4 font-display text-3xl font-bold text-[var(--brand-navy)] leading-none tracking-tight">
        {value}
      </div>
      <div className="mt-1.5 text-sm font-medium text-[var(--brand-muted)]">{label}</div>
      <div className="mt-1 text-xs text-[var(--brand-muted)] opacity-60">vs. last period</div>
    </div>
  );
}
