import { callRecoveryModelJson } from "@/lib/llm";
import { hasOpenAI } from "@/lib/env";
import { RECOVERY_SYSTEM_PROMPT } from "./prompt";
import type { RecoveryAgentInput, RecoveryAgentResult, ImprovementPlanStep } from "./types";

function isStep(x: unknown): x is ImprovementPlanStep {
  if (!x || typeof x !== "object") return false;
  const o = x as Record<string, unknown>;
  return typeof o.title === "string" && typeof o.detail === "string";
}

function parseAgentJson(raw: string): RecoveryAgentResult | null {
  try {
    const data = JSON.parse(raw) as Record<string, unknown>;
    const agent_message = data.agent_message;
    const product_bucket = data.product_bucket;
    const suggested_reapply = data.suggested_reapply;
    const plan = data.improvement_plan;
    if (typeof agent_message !== "string" || typeof product_bucket !== "string") return null;
    if (typeof suggested_reapply !== "string") return null;
    if (!Array.isArray(plan) || plan.length < 1) return null;
    const steps = plan.filter(isStep).slice(0, 3);
    if (steps.length < 3) return null;
    const pros =
      typeof data.pros_cons_snippet === "string" ? data.pros_cons_snippet : undefined;
    return {
      agent_message,
      product_bucket,
      improvement_plan: steps,
      suggested_reapply,
      pros_cons_snippet: pros,
    };
  } catch {
    return null;
  }
}

function fallbackResult(input: RecoveryAgentInput): RecoveryAgentResult {
  const bucket = "Short-term business term loan";
  const steps: ImprovementPlanStep[] = [
    {
      title: "Stabilize monthly revenue",
      detail: `Work toward consistent deposits that show roughly $${(input.revenue_target ?? 10000).toLocaleString()}+ average monthly revenue (Fundwell-network typical floor is often around $10k+).`,
      icon_hint: "📈",
    },
    {
      title: "Strengthen credit profile",
      detail: `Aim toward roughly ${input.credit_target ?? 525}+ personal FICO over time (network minimums are often in the ~500–550+ range depending on product).`,
      icon_hint: "💳",
    },
    {
      title: "Gather bank statements",
      detail:
        "Pull 3–6 months of business bank statements plus EIN/formation basics so you can re-apply in minutes when metrics line up.",
      icon_hint: "📄",
    },
  ];
  const msg = `Hi — this is Fundwell. We weren’t able to approve ${input.business_name} yet, but this is usually fixable. Your primary flag was “${input.decline_reason}.” The most realistic path for you right now looks like a ${bucket}: fast, flexible, founder-friendly capital without giving up equity.

Here’s the plain-English version: you’re at about ${input.readiness_score}% readiness versus typical Fundwell-network thresholds (revenue ~$${(input.revenue_target ?? 10000).toLocaleString()}/mo target for this scenario, credit moving toward ~${input.credit_target ?? 525}+, and time-in-business toward ~${input.months_target ?? 12}+ months where relevant).

If you want the speed advantage Fundwell is built for: decisions are often within hours, and funding can often hit your account within ~24 hours of approval when you qualify — with transparent trade-offs vs. slower bank options.

Come back ${input.nudgeKind === "decline_day0" ? "in about 3–4 months" : "once you’ve made progress on the steps below"} and we’ll re-check.`;
  return {
    agent_message: msg,
    product_bucket: bucket,
    improvement_plan: steps,
    suggested_reapply: "in about 3–4 months",
  };
}

export async function runRecoveryAgent(
  input: RecoveryAgentInput
): Promise<RecoveryAgentResult> {
  const userPayload = {
    nudge_kind: input.nudgeKind,
    business_name: input.business_name,
    industry: input.industry ?? null,
    decline_reason: input.decline_reason,
    monthly_revenue: input.monthly_revenue ?? null,
    revenue_target: input.revenue_target ?? null,
    time_in_business_months: input.time_in_business ?? null,
    months_target: input.months_target ?? null,
    credit_score: input.credit_score ?? null,
    credit_target: input.credit_target ?? null,
    existing_debt: input.existing_debt ?? null,
    bank_statement_months: input.bank_statement_months ?? null,
    readiness_score: input.readiness_score,
    pipeline_stage: input.stage,
    days_in_pipeline: input.days_in_pipeline,
    loan_amount_requested: input.loan_amount ?? null,
    prior_message_summary: input.prior_message_summary ?? null,
  };

  if (!hasOpenAI()) {
    return fallbackResult(input);
  }

  try {
    const raw = await callRecoveryModelJson(
      RECOVERY_SYSTEM_PROMPT,
      JSON.stringify(userPayload)
    );
    const parsed = parseAgentJson(raw);
    if (parsed) return parsed;
  } catch {
    /* fall through */
  }
  return fallbackResult(input);
}
