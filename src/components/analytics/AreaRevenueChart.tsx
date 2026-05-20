"use client";

import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer,
} from "recharts";
import type { MonthlyRevenue } from "@/lib/analytics-seed";

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{ dataKey?: string; color?: string; name?: string; value?: number }>;
  label?: string;
}

function fmt(v: number) {
  if (v >= 1000000) return `$${(v / 1000000).toFixed(1)}M`;
  if (v >= 1000) return `$${(v / 1000).toFixed(0)}k`;
  return `$${v}`;
}

function CustomTooltip({ active, payload, label }: CustomTooltipProps) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl border border-[var(--brand-slate)] bg-white px-4 py-3 shadow-lg text-sm">
      <div className="font-semibold text-[var(--brand-navy)] mb-2">{label}</div>
      {payload.map((p) => (
        <div key={p.dataKey} className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full" style={{ backgroundColor: p.color }} />
          <span className="text-[var(--brand-muted)]">{p.name}</span>
          <span className="ml-auto font-semibold text-[var(--brand-navy)]">{fmt(p.value as number)}</span>
        </div>
      ))}
    </div>
  );
}

export default function AreaRevenueChart({ data }: { data: MonthlyRevenue[] }) {
  return (
    <div className="rounded-2xl border border-[var(--brand-slate)] bg-white/90 p-5 shadow-[0_2px_12px_rgba(15,31,61,0.06)] h-full">
      <div className="mb-4">
        <h3 className="font-display text-lg font-bold text-[var(--brand-navy)]">Revenue Recovered</h3>
        <p className="text-xs text-[var(--brand-muted)] mt-0.5">Cumulative loan value re-funded each month</p>
      </div>
      <ResponsiveContainer width="100%" height={260}>
        <AreaChart data={data} margin={{ top: 4, right: 8, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="gradRecovered" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%"  stopColor="#FF6B4A" stopOpacity={0.22} />
              <stop offset="95%" stopColor="#FF6B4A" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="gradPipeline" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%"  stopColor="#F5A623" stopOpacity={0.12} />
              <stop offset="95%" stopColor="#F5A623" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid vertical={false} stroke="#E8E4DD" strokeDasharray="4 4" />
          <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: "#9E9589" }} />
          <YAxis axisLine={false} tickLine={false} tickFormatter={fmt} tick={{ fontSize: 11, fill: "#9E9589" }} width={52} />
          <Tooltip content={<CustomTooltip />} />
          <Area
            type="monotone" dataKey="pipeline" name="Pipeline Value"
            stroke="#F5A623" strokeWidth={2} strokeDasharray="5 3"
            fill="url(#gradPipeline)"
            isAnimationActive animationDuration={700} animationEasing="ease-out"
          />
          <Area
            type="monotone" dataKey="recovered" name="Recovered"
            stroke="#FF6B4A" strokeWidth={2.5}
            fill="url(#gradRecovered)"
            isAnimationActive animationDuration={600} animationEasing="ease-out" animationBegin={0}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
