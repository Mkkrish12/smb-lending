"use client";

import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ReferenceLine, ResponsiveContainer,
} from "recharts";
import type { TimeSavedRow } from "@/lib/analytics-seed";

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{ dataKey?: string; color?: string; name?: string; value?: number }>;
  label?: string;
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
          <span className="ml-auto font-semibold text-[var(--brand-navy)]">{p.value}</span>
        </div>
      ))}
    </div>
  );
}

export default function TimeSavedChart({ data }: { data: TimeSavedRow[] }) {
  return (
    <div className="rounded-2xl border border-[var(--brand-slate)] bg-white/90 p-5 shadow-[0_2px_12px_rgba(15,31,61,0.06)] h-full relative">
      <div className="flex items-start justify-between gap-4 mb-4">
        <div>
          <h3 className="font-display text-lg font-bold text-[var(--brand-navy)]">Team Hours Saved</h3>
          <p className="text-xs text-[var(--brand-muted)] mt-0.5">Manual follow-up hours replaced by Bethany each month</p>
        </div>
        {/* Annotation chip */}
        <div className="shrink-0 rounded-xl bg-[var(--brand-cream)] border-l-4 border-[var(--brand-coral)] px-3 py-2 text-[11px] text-[var(--brand-navy)] leading-snug max-w-[160px]">
          At current growth, Bethany will save your team <strong>500+ hrs/month</strong> by June
        </div>
      </div>
      <ResponsiveContainer width="100%" height={240}>
        <BarChart data={data} margin={{ top: 4, right: 8, left: 0, bottom: 0 }}>
          <CartesianGrid vertical={false} stroke="#E8E4DD" strokeDasharray="4 4" />
          <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: "#9E9589" }} />
          <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: "#9E9589" }} />
          <Tooltip content={<CustomTooltip />} />
          <ReferenceLine y={300} stroke="#FF6B4A" strokeDasharray="6 3" strokeWidth={1.5}
            label={{ value: "Team capacity", position: "insideTopRight", fontSize: 10, fill: "#FF6B4A", dy: -4 }}
          />
          <Bar dataKey="messages" name="Messages sent" stackId="a" fill="#0F1F3D"
            isAnimationActive animationDuration={600} animationEasing="ease-out" radius={[0,0,0,0]} />
          <Bar dataKey="hours" name="Hours saved" stackId="a" fill="#00C896"
            isAnimationActive animationDuration={600} animationEasing="ease-out" radius={[4,4,0,0]} />
        </BarChart>
      </ResponsiveContainer>

      <div className="mt-3 flex gap-4 text-xs">
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm inline-block" style={{ backgroundColor: "#00C896" }} />
          <span className="text-[var(--brand-muted)]">Hours saved</span>
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm inline-block" style={{ backgroundColor: "#0F1F3D" }} />
          <span className="text-[var(--brand-muted)]">Messages sent</span>
        </span>
      </div>
    </div>
  );
}
