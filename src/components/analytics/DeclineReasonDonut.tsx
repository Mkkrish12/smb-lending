"use client";

import { useState } from "react";
import {
  PieChart, Pie, Cell, Tooltip, ResponsiveContainer,
  type TooltipProps,
} from "recharts";
import type { DeclineReason } from "@/lib/analytics-seed";

function CustomTooltip({ active, payload }: TooltipProps<number, string>) {
  if (!active || !payload?.length) return null;
  const d = payload[0];
  const total = (d.payload as { total: number }).total;
  return (
    <div className="rounded-xl border border-[var(--brand-slate)] bg-white px-3 py-2 shadow-lg text-sm">
      <div className="font-semibold text-[var(--brand-navy)]">{d.name}</div>
      <div className="text-[var(--brand-muted)]">
        {d.value} · {((Number(d.value) / total) * 100).toFixed(1)}%
      </div>
    </div>
  );
}

export default function DeclineReasonDonut({ data }: { data: DeclineReason[] }) {
  const [activeIdx, setActiveIdx] = useState<number | null>(null);
  const total = data.reduce((s, d) => s + d.count, 0);
  const enriched = data.map((d) => ({ ...d, total }));

  return (
    <div className="rounded-2xl border border-[var(--brand-slate)] bg-white/90 p-5 shadow-[0_2px_12px_rgba(15,31,61,0.06)] h-full flex flex-col">
      <div className="mb-3">
        <h3 className="font-display text-lg font-bold text-[var(--brand-navy)]">Why Applicants Were Declined</h3>
        <p className="text-xs text-[var(--brand-muted)] mt-0.5">Distribution of primary decline reasons</p>
      </div>

      <div className="flex items-center gap-6 flex-1">
        {/* Donut */}
        <div className="relative shrink-0" style={{ width: 220, height: 220 }}>
          <ResponsiveContainer width={220} height={220}>
            <PieChart>
              <Pie
                data={enriched} cx="50%" cy="50%"
                innerRadius={70} outerRadius={105}
                dataKey="count" nameKey="reason"
                isAnimationActive animationDuration={700} animationEasing="ease-out"
                onMouseEnter={(_, i) => setActiveIdx(i)}
                onMouseLeave={() => setActiveIdx(null)}
              >
                {enriched.map((entry, i) => (
                  <Cell
                    key={entry.reason}
                    fill={entry.color}
                    opacity={entry.color === "#E8E4DD" ? 1 : 0.85}
                    outerRadius={activeIdx === i ? 112 : 105}
                  />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
            </PieChart>
          </ResponsiveContainer>
          {/* Center text */}
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
            <span className="font-display text-2xl font-bold text-[var(--brand-navy)]">{total.toLocaleString()}</span>
            <span className="text-xs text-[var(--brand-muted)]">total</span>
          </div>
        </div>

        {/* Legend */}
        <div className="flex-1 grid grid-cols-1 gap-2">
          {data.map((d) => (
            <div key={d.reason} className="flex items-center gap-2">
              <span
                className="h-2 w-2 rounded-full shrink-0"
                style={{ backgroundColor: d.color }}
              />
              <span className="text-[11px] text-[var(--brand-muted)] flex-1 truncate">{d.reason}</span>
              <span className="text-[11px] font-semibold text-[var(--brand-navy)]">{d.count}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
