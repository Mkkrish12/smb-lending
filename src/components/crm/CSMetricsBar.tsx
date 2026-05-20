"use client";

import * as React from "react";

type Metric = {
  label: string;
  value: string | number;
  color: string;
  urgent?: boolean;
  index: number;
};

function MetricChip({ label, value, color, urgent, index }: Metric) {
  return (
    <div
      className="card-enter flex-1 min-w-[120px] rounded-xl border border-[var(--brand-slate)] bg-white/90 px-4 py-3 flex flex-col gap-0.5"
      style={{
        "--i": index,
        ...(urgent ? { animation: "urgentPulse 3s ease-in-out infinite" } : {}),
      } as React.CSSProperties}
    >
      <span className="font-display text-2xl font-bold" style={{ color }}>
        {value}
      </span>
      <span className="text-xs font-medium text-[var(--brand-muted)]">{label}</span>
    </div>
  );
}

type Props = {
  active: number;
  followupsDue: number;
  atRisk: number;
  readyToClose: number;
  avgDaysToClose: number;
};

export default function CSMetricsBar({ active, followupsDue, atRisk, readyToClose, avgDaysToClose }: Props) {
  return (
    <div className="flex gap-3 flex-wrap mb-6">
      <MetricChip label="Active Leads"     value={active}                color="#0F1F3D" index={0} />
      <MetricChip label="Follow-ups Due"   value={followupsDue}          color="#FF6B4A" urgent index={1} />
      <MetricChip label="At Risk ⚠️"       value={atRisk}                color="#F5A623" urgent index={2} />
      <MetricChip label="Ready to Close"   value={readyToClose}          color="#00C896" index={3} />
      <MetricChip label="Avg Days to Close" value={`${avgDaysToClose}d`} color="#9E9589" index={4} />
    </div>
  );
}
