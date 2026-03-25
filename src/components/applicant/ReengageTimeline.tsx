import type { ContactEventRow } from "@/lib/applicantQueries";
import type { Applicant } from "@/lib/types";

function StageIcon({ done }: { done: boolean }) {
  if (done) {
    return (
      <span className="text-[var(--brand-green)]" aria-hidden>
        ✓
      </span>
    );
  }
  return (
    <span className="text-[var(--brand-amber)]" aria-hidden>
      ◷
    </span>
  );
}

export default function ReengageTimeline({
  applicant,
  events,
}: {
  applicant: Applicant;
  events: ContactEventRow[];
}) {
  const days = applicant.daysInPipeline;
  const agentCount = events.filter((e) => e.event_type === "agent_message").length;

  const milestones = [
    {
      label: "Decline recovery message sent",
      sub: "Day 0",
      done: agentCount >= 1 || days >= 0,
    },
    {
      label: "30-day check-in",
      sub: "Day 30",
      done: agentCount >= 2 || days >= 30,
    },
    {
      label: "60-day check-in",
      sub: "Day 60",
      done: agentCount >= 3 || days >= 60,
    },
    {
      label: "Ready notification",
      sub: "When readiness ≥ 85%",
      done: applicant.readiness_score >= 85,
    },
  ];

  return (
    <div className="mt-6 border border-[var(--brand-slate)] bg-white/90 rounded-2xl shadow-[0_2px_12px_rgba(15,31,61,0.06)] p-5">
      <h2 className="font-display text-xl font-bold text-[var(--brand-navy)]">
        Re-engagement timeline
      </h2>
      <ul className="mt-4 space-y-4">
        {milestones.map((m) => (
          <li key={m.sub} className="flex gap-3">
            <div className="mt-0.5 w-6 flex justify-center">
              <StageIcon done={m.done} />
            </div>
            <div>
              <div className="text-sm font-semibold text-[var(--brand-navy)]">
                {m.label}
              </div>
              <div className="text-xs text-[var(--brand-muted)]">{m.sub}</div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
