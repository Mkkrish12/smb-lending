import type { TopWin } from "@/lib/analytics-seed";

const REASON_COLORS: Record<string, string> = {
  "Insufficient Revenue": "bg-[rgba(255,107,74,0.12)] text-[var(--brand-coral)]",
  "Low Revenue":          "bg-[rgba(255,107,74,0.12)] text-[var(--brand-coral)]",
  "Low Credit Score":     "bg-[rgba(108,99,255,0.12)] text-[#6c63ff]",
  "Credit Score":         "bg-[rgba(108,99,255,0.12)] text-[#6c63ff]",
  "Time in Business":     "bg-[rgba(245,166,35,0.12)] text-[#8a6200]",
  "High Existing Debt":   "bg-[rgba(15,31,61,0.08)] text-[var(--brand-navy)]",
  "Incomplete Documentation": "bg-[rgba(0,200,150,0.12)] text-[#007a5a]",
};

function fmt$(n: number) {
  if (n >= 1000) return `$${(n / 1000).toFixed(0)}k`;
  return `$${n}`;
}

export default function TopWinsTable({ data }: { data: TopWin[] }) {
  return (
    <div className="rounded-2xl border border-[var(--brand-slate)] bg-white/90 p-5 shadow-[0_2px_12px_rgba(15,31,61,0.06)] h-full flex flex-col">
      <div className="mb-4">
        <h3 className="font-display text-lg font-bold text-[var(--brand-navy)]">Top Recovery Wins</h3>
        <p className="text-xs text-[var(--brand-muted)] mt-0.5">Highest-value re-funded applicants</p>
      </div>

      <table className="w-full text-sm flex-1">
        <thead>
          <tr className="border-b border-[var(--brand-slate)]">
            <th className="text-left pb-2 text-[10px] font-semibold text-[var(--brand-muted)] uppercase tracking-wide">Business</th>
            <th className="text-left pb-2 text-[10px] font-semibold text-[var(--brand-muted)] uppercase tracking-wide hidden sm:table-cell">Reason</th>
            <th className="text-right pb-2 text-[10px] font-semibold text-[var(--brand-muted)] uppercase tracking-wide">Days</th>
            <th className="text-right pb-2 text-[10px] font-semibold text-[var(--brand-muted)] uppercase tracking-wide">Amount</th>
          </tr>
        </thead>
        <tbody>
          {data.map((row, i) => (
            <tr
              key={row.business_name}
              className="border-b border-[var(--brand-slate)] last:border-0"
              style={{ backgroundColor: i % 2 === 0 ? "transparent" : "rgba(253,248,242,0.6)" }}
            >
              <td className="py-3 font-semibold text-[var(--brand-navy)] text-[13px]">{row.business_name}</td>
              <td className="py-3 hidden sm:table-cell">
                <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold ${REASON_COLORS[row.decline_reason] ?? "bg-gray-50 text-gray-500"}`}>
                  {row.decline_reason}
                </span>
              </td>
              <td className="py-3 text-right text-[var(--brand-muted)] text-[12px] whitespace-nowrap">
                <span className="mr-1">📅</span>{row.days_to_recovery}d
              </td>
              <td className="py-3 text-right font-display font-bold text-[14px]" style={{ color: "var(--brand-coral)" }}>
                {fmt$(row.loan_amount)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="mt-4 pt-3 border-t border-[var(--brand-slate)]">
        <span className="text-sm font-semibold" style={{ color: "var(--brand-coral)" }}>
          View all {data.length > 5 ? data.length : 74} wins →
        </span>
      </div>
    </div>
  );
}
