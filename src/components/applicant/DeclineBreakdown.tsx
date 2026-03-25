import type { Applicant } from "@/lib/types";

function barColor(pct: number) {
  if (pct >= 0.9) return "var(--brand-green)";
  if (pct >= 0.65) return "var(--brand-amber)";
  return "var(--brand-coral)";
}

function MetricRow({
  label,
  currentLabel,
  targetLabel,
  pct,
}: {
  label: string;
  currentLabel: string;
  targetLabel: string;
  pct: number;
}) {
  const p = Math.max(0, Math.min(1, pct));
  const pctDisplay = Math.round(p * 100);
  return (
    <div className="py-3 border-b border-[var(--brand-slate)] last:border-0">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <span className="text-sm font-semibold text-[var(--brand-navy)]">{label}</span>
        <span className="text-xs text-[var(--brand-muted)]">
          {currentLabel}
          <span className="mx-1">·</span>
          Target: {targetLabel}
        </span>
      </div>
      <div className="mt-2 h-2 w-full rounded-full bg-[var(--brand-slate)] overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-500"
          style={{ width: `${pctDisplay}%`, backgroundColor: barColor(p) }}
        />
      </div>
      <div className="mt-1 text-xs font-medium text-[var(--brand-muted)]">
        {pctDisplay}% toward target
      </div>
    </div>
  );
}

export default function DeclineBreakdown({ applicant }: { applicant: Applicant }) {
  const d = applicant.decline_details;
  const rev = applicant.monthly_revenue ?? 0;
  const credit = applicant.credit_score ?? 0;
  const months = applicant.time_in_business ?? 0;

  const revT = d?.revenue_target ?? 10_000;
  const creditT = d?.credit_target ?? 525;
  const monthsT = d?.months_target ?? 12;

  const revPct = revT > 0 ? rev / revT : 0;
  const creditPct = creditT > 0 ? credit / creditT : 0;
  const monthsPct = monthsT > 0 ? months / monthsT : 0;

  return (
    <div className="border border-[var(--brand-slate)] bg-white/90 rounded-2xl shadow-[0_2px_12px_rgba(15,31,61,0.06)] p-5">
      <h2 className="font-display text-xl font-bold text-[var(--brand-navy)]">
        Decline breakdown
      </h2>
      <p className="mt-1 text-xs text-[var(--brand-muted)]">
        Progress toward Fundwell-style typical thresholds (ranges, not single cutoffs).
      </p>
      <div className="mt-2">
        <MetricRow
          label="Revenue"
          currentLabel={`$${Math.round(rev).toLocaleString()}/mo`}
          targetLabel={`$${Math.round(revT).toLocaleString()}/mo`}
          pct={revPct}
        />
        <MetricRow
          label="Time in business"
          currentLabel={`${months} mo`}
          targetLabel={`${monthsT} mo`}
          pct={monthsPct}
        />
        <MetricRow
          label="Credit score"
          currentLabel={String(credit)}
          targetLabel={String(Math.round(creditT))}
          pct={creditPct}
        />
      </div>
    </div>
  );
}
