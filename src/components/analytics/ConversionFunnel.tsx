"use client";

import type { FunnelRow } from "@/lib/analytics-seed";

export default function ConversionFunnel({ data }: { data: FunnelRow[] }) {
  const refundedRow = data[data.length - 1];
  const totalWidth = 880;
  const segmentHeight = 72;

  return (
    <div className="rounded-2xl border border-[var(--brand-slate)] bg-white/90 p-6 shadow-[0_2px_12px_rgba(15,31,61,0.06)]">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="font-display text-lg font-bold text-[var(--brand-navy)]">Conversion Through Recovery Pipeline</h3>
          <p className="text-xs text-[var(--brand-muted)] mt-0.5">What % of declined applicants make it to each stage</p>
        </div>
        <div className="text-right">
          <div className="font-display text-4xl font-bold" style={{ color: "var(--brand-coral)" }}>
            {refundedRow?.pct ?? 0}%
          </div>
          <div className="text-xs text-[var(--brand-muted)] mt-0.5 max-w-[200px] text-right">
            of declined applicants are re-funded — industry baseline is &lt;1%
          </div>
        </div>
      </div>

      {/* SVG Funnel */}
      <div className="overflow-x-auto">
        <svg width="100%" viewBox={`0 0 ${totalWidth} ${(segmentHeight + 32) * data.length - 8}`}
          style={{ minWidth: 480 }}>
          {data.map((row, i) => {
            const barW = (row.pct / 100) * totalWidth;
            const y = i * (segmentHeight + 32);
            const isLight = row.color === "#E8E4DD";
            const textColor = isLight ? "#0F1F3D" : "#fff";

            return (
              <g key={row.stage}>
                {/* Stage label above */}
                <text
                  x={0} y={y + 14}
                  fontSize={12} fontFamily="DM Sans, sans-serif"
                  fill="#9E9589" fontWeight={500}
                >
                  {row.stage}
                </text>

                {/* Bar */}
                <rect
                  x={0} y={y + 20}
                  width={barW} height={segmentHeight}
                  rx={8} ry={8}
                  fill={row.color}
                  opacity={isLight ? 1 : 0.9}
                />

                {/* Count + pct inside bar */}
                {barW > 80 && (
                  <text
                    x={16} y={y + 20 + segmentHeight / 2 + 6}
                    fontSize={15} fontFamily="Fraunces, serif"
                    fill={textColor} fontWeight={700}
                  >
                    {row.count.toLocaleString()} · {row.pct}%
                  </text>
                )}

                {/* Connector line to next */}
                {i < data.length - 1 && (
                  <line
                    x1={barW / 2} y1={y + 20 + segmentHeight}
                    x2={barW / 2} y2={y + 20 + segmentHeight + 20}
                    stroke="#E8E4DD" strokeWidth={2} strokeDasharray="3 2"
                  />
                )}
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}
