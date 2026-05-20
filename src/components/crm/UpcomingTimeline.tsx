"use client";

import type { UpcomingAction } from "@/lib/crm-seed";
import type { CRMLead } from "@/lib/crm-seed";

type Section = { title: string; actions: UpcomingAction[] };

function ActionChip({ action, type }: { action: UpcomingAction; type: "auto" | "manual" }) {
  const isAuto = type === "auto";
  return (
    <div
      className="flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium"
      style={isAuto
        ? { backgroundColor: "rgba(232,228,221,0.6)", color: "var(--brand-navy)" }
        : { backgroundColor: "rgba(245,166,35,0.12)", color: "#8a6200" }
      }
    >
      <span>{isAuto ? "🤖" : "👤"}</span>
      <span className="font-semibold">{action.label}</span>
      <span className="opacity-60">→</span>
      <span>{action.lead_name}</span>
    </div>
  );
}

function groupByDate(actions: UpcomingAction[]): Map<string, UpcomingAction[]> {
  const map = new Map<string, UpcomingAction[]>();
  for (const a of actions) {
    const key = a.date
      ? new Date(a.date).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })
      : "Scheduled";
    if (!map.has(key)) map.set(key, []);
    map.get(key)!.push(a);
  }
  return map;
}

type Props = {
  thisWeek: UpcomingAction[];
  nextWeek: UpcomingAction[];
  later: UpcomingAction[];
  onOpenLead?: (lead: CRMLead) => void;
};

export default function UpcomingTimeline({ thisWeek, nextWeek, later }: Props) {
  const sections: Section[] = [
    { title: "This Week", actions: thisWeek },
    { title: "Next Week", actions: nextWeek },
    { title: "Later this month", actions: later },
  ].filter((s) => s.actions.length > 0);

  if (sections.length === 0) return null;

  const totalThisWeek = thisWeek.length;

  return (
    <div className="mt-8">
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-display text-xl font-bold text-[var(--brand-navy)]">Upcoming 30 Days</h2>
        {totalThisWeek > 0 && (
          <span className="px-3 py-1 rounded-full text-xs font-semibold bg-[rgba(255,107,74,0.1)] text-[var(--brand-coral)]">
            {totalThisWeek} action{totalThisWeek !== 1 ? "s" : ""} this week
          </span>
        )}
      </div>

      <div className="space-y-4">
        {sections.map((section) => {
          const grouped = groupByDate(section.actions);
          return (
            <div key={section.title} className="rounded-2xl border border-[var(--brand-slate)] bg-white/90 overflow-hidden shadow-[0_2px_12px_rgba(15,31,61,0.04)]">
              <div className="px-5 py-3 border-b border-[var(--brand-slate)] bg-[rgba(232,228,221,0.3)]">
                <span className="text-xs font-semibold text-[var(--brand-muted)] uppercase tracking-wide">{section.title}</span>
              </div>
              <div className="divide-y divide-[var(--brand-slate)]">
                {Array.from(grouped.entries()).map(([date, acts]) => (
                  <div key={date} className="flex gap-4 px-5 py-3 hover:bg-[rgba(253,248,242,0.6)] transition-colors">
                    <div className="w-24 shrink-0 text-xs font-semibold text-[var(--brand-navy)] mt-1">{date}</div>
                    <div className="flex flex-col gap-1.5 flex-1 flex-wrap">
                      {acts.map((a) => <ActionChip key={a.id} action={a} type={a.type} />)}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
