import type { Applicant } from "@/lib/types";

export default function ImprovementPlanSection({
  applicant,
}: {
  applicant: Applicant;
}) {
  const plan = applicant.improvement_plan;
  const steps = plan?.steps ?? [];

  return (
    <div className="mt-6 border border-[var(--brand-slate)] bg-white/90 rounded-2xl shadow-[0_2px_12px_rgba(15,31,61,0.06)] p-5">
      <h2 className="font-display text-xl font-bold text-[var(--brand-navy)]">
        Improvement plan
      </h2>
      {plan?.product_bucket && (
        <p className="mt-2 text-sm text-[var(--brand-muted)]">
          Most realistic path now:{" "}
          <span className="font-semibold text-[var(--brand-navy)]">
            {plan.product_bucket}
          </span>
        </p>
      )}
      {plan?.suggested_reapply && (
        <p className="mt-1 text-sm text-[var(--brand-muted)]">
          Suggested return:{" "}
          <span className="font-semibold text-[var(--brand-navy)]">
            {plan.suggested_reapply}
          </span>
        </p>
      )}
      <ol className="mt-4 space-y-4">
        {steps.length === 0 ? (
          <li className="text-sm text-[var(--brand-muted)]">
            No plan stored yet. Run Simulate or Send Nudge when Supabase is connected.
          </li>
        ) : (
          steps.map((step, i) => (
            <li key={i} className="flex gap-3">
              <span className="font-display font-bold text-[var(--brand-coral)] shrink-0">
                {i + 1}.
              </span>
              <div>
                <div className="text-sm font-semibold text-[var(--brand-navy)] flex items-center gap-2">
                  {step.icon_hint ? <span aria-hidden>{step.icon_hint}</span> : null}
                  {step.title}
                </div>
                <p className="mt-1 text-sm text-[var(--brand-muted)] leading-relaxed">
                  {step.detail}
                </p>
              </div>
            </li>
          ))
        )}
      </ol>
    </div>
  );
}
