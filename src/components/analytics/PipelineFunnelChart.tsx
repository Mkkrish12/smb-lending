"use client";

import {
  BarChart, Bar, XAxis, YAxis, Cell,
  LabelList, ResponsiveContainer, Tooltip,
} from "recharts";
import type { PipelineCount } from "@/lib/analytics-seed";

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{ dataKey?: string; color?: string; name?: string; value?: number; payload?: { stage?: string } }>;
}

function CustomTooltip({ active, payload }: CustomTooltipProps) {
  if (!active || !payload?.length) return null;
  const d = payload[0];
  return (
    <div className="rounded-xl border border-[var(--brand-slate)] bg-white px-3 py-2 shadow-lg text-sm">
      <span className="font-semibold text-[var(--brand-navy)]">{d.payload?.stage}: </span>
      <span className="text-[var(--brand-muted)]">{d.value} applicants</span>
    </div>
  );
}

export default function PipelineFunnelChart({ data }: { data: PipelineCount[] }) {
  const max = Math.max(...data.map((d) => d.count));
  return (
    <div className="rounded-2xl border border-[var(--brand-slate)] bg-white/90 p-5 shadow-[0_2px_12px_rgba(15,31,61,0.06)] h-full">
      <div className="mb-4">
        <h3 className="font-display text-lg font-bold text-[var(--brand-navy)]">Recovery Pipeline</h3>
        <p className="text-xs text-[var(--brand-muted)] mt-0.5">Applicants at each stage right now</p>
      </div>
      <ResponsiveContainer width="100%" height={260}>
        <BarChart data={data} layout="vertical" margin={{ top: 0, right: 56, left: 0, bottom: 0 }}>
          <XAxis type="number" hide domain={[0, max * 1.25]} />
          <YAxis
            type="category" dataKey="stage" axisLine={false} tickLine={false}
            tick={{ fontSize: 11, fill: "#9E9589" }} width={104}
          />
          <Tooltip content={<CustomTooltip />} cursor={{ fill: "rgba(232,228,221,0.4)" }} />
          <Bar dataKey="count" radius={[0, 6, 6, 0]} isAnimationActive animationDuration={600} animationEasing="ease-out" barSize={26}>
            {data.map((entry) => (
              <Cell key={entry.stage} fill={entry.color} />
            ))}
            <LabelList
              dataKey="count"
              position="right"
              formatter={(v) => `${v}`}
              style={{ fontSize: 12, fontWeight: 600, fill: "#0F1F3D" }}
            />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
