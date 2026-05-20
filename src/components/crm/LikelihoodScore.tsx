"use client";

import * as React from "react";

function scoreColor(score: number) {
  if (score >= 80) return "#00C896";
  if (score >= 50) return "#F5A623";
  return "#FF6B4A";
}

// Circular ring variant (for drawer header)
export function LikelihoodRing({ score, size = 56 }: { score: number; size?: number }) {
  const color = scoreColor(score);
  const r = (size - 8) / 2;
  const circ = 2 * Math.PI * r;
  const fill = (score / 100) * circ;

  return (
    <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ transform: "rotate(-90deg)" }}>
        <circle cx={size / 2} cy={size / 2} r={r} stroke="#E8E4DD" strokeWidth={6} fill="none" />
        <circle
          cx={size / 2} cy={size / 2} r={r}
          stroke={color} strokeWidth={6} fill="none"
          strokeDasharray={`${fill} ${circ - fill}`}
          strokeLinecap="round"
        />
      </svg>
      <span
        className="absolute font-display font-bold text-center"
        style={{ fontSize: size * 0.22, color, lineHeight: 1 }}
      >
        {score}
      </span>
    </div>
  );
}

// Horizontal bar variant (for table rows)
export function LikelihoodBar({ score }: { score: number }) {
  const color = scoreColor(score);
  const [tooltip, setTooltip] = React.useState(false);

  return (
    <div className="relative" onMouseEnter={() => setTooltip(true)} onMouseLeave={() => setTooltip(false)}>
      <div className="flex items-center gap-2">
        <div className="w-20 h-1.5 rounded-full bg-[#E8E4DD] overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-700"
            style={{ width: `${score}%`, backgroundColor: color }}
          />
        </div>
        <span className="font-display text-[13px] font-bold" style={{ color }}>
          {score}%
        </span>
      </div>

      {tooltip && (
        <div className="absolute bottom-full left-0 mb-2 z-50 w-48 rounded-xl border border-[var(--brand-slate)] bg-white shadow-lg p-3 text-xs">
          <div className="font-semibold text-[var(--brand-navy)] mb-2">Likelihood Score: {score}%</div>
          <div className="space-y-1 text-[var(--brand-muted)]">
            <div className="flex justify-between"><span>Readiness progress</span><span className="font-semibold text-[var(--brand-navy)]">34/40</span></div>
            <div className="flex justify-between"><span>Engagement signals</span><span className="font-semibold text-[var(--brand-navy)]">28/30</span></div>
            <div className="flex justify-between"><span>Time momentum</span><span className="font-semibold text-[var(--brand-navy)]">20/20</span></div>
            <div className="flex justify-between"><span>Recency</span><span className="font-semibold text-[var(--brand-navy)]">10/10</span></div>
          </div>
        </div>
      )}
    </div>
  );
}
