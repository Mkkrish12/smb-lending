"use client";

import {
  LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer,
} from "recharts";
import type { CACRow } from "@/lib/analytics-seed";

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{ dataKey?: string; color?: string; name?: string; value?: number }>;
  label?: string;
}

function fmt(v: number) {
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

export default function CACSavingsChart({ data }: { data: CACRow[] }) {
  const total = data[data.length - 1]?.cumulative ?? 0;
  const equiv = (total / 850).toFixed(1);

  return (
    <div className="rounded-2xl border border-[var(--brand-slate)] bg-white/90 p-5 shadow-[0_2px_12px_rgba(15,31,61,0.06)] h-full">
      <div className="mb-2">
        <h3 className="font-display text-lg font-bold text-[var(--brand-navy)]">CAC Saved</h3>
        <p className="text-xs text-[var(--brand-muted)] mt-0.5">vs. cost to acquire a new customer ($850 avg)</p>
      </div>
      {/* Insight chip */}
      <div className="mb-4 inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold"
        style={{ backgroundColor: "rgba(245,166,35,0.12)", color: "#8a6200" }}>
        💡 Equivalent of {equiv} new customer acquisitions saved
      </div>
      <ResponsiveContainer width="100%" height={220}>
        <LineChart data={data} margin={{ top: 4, right: 8, left: 0, bottom: 0 }}>
          <CartesianGrid vertical={false} stroke="#E8E4DD" strokeDasharray="4 4" />
          <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: "#9E9589" }} />
          <YAxis axisLine={false} tickLine={false} tickFormatter={fmt} tick={{ fontSize: 11, fill: "#9E9589" }} width={44} />
          <Tooltip content={<CustomTooltip />} />
          <Line
            type="monotone" dataKey="saved" name="Monthly saved"
            stroke="#F5A623" strokeWidth={2}
            dot={{ r: 4, fill: "#F5A623", strokeWidth: 0 }}
            isAnimationActive animationDuration={600} animationEasing="ease-out"
          />
          <Line
            type="monotone" dataKey="cumulative" name="Cumulative"
            stroke="#00C896" strokeWidth={3}
            dot={false}
            isAnimationActive animationDuration={700} animationEasing="ease-out"
          />
        </LineChart>
      </ResponsiveContainer>

      <div className="mt-3 flex gap-4 text-xs">
        <span className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full inline-block" style={{ backgroundColor: "#F5A623" }} />
          <span className="text-[var(--brand-muted)]">Monthly saved</span>
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full inline-block" style={{ backgroundColor: "#00C896" }} />
          <span className="text-[var(--brand-muted)]">Cumulative</span>
        </span>
      </div>
    </div>
  );
}
