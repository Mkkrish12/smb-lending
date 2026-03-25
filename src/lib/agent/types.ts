export type RecoveryNudgeKind =
  | "decline_day0"
  | "nurture_30"
  | "nurture_60"
  | "ready_cta"
  | "won_congrats";

export type ImprovementPlanStep = {
  title: string;
  detail: string;
  icon_hint?: string;
};

export type RecoveryAgentResult = {
  agent_message: string;
  product_bucket: string;
  improvement_plan: ImprovementPlanStep[];
  suggested_reapply: string;
  pros_cons_snippet?: string;
};

export type RecoveryAgentInput = {
  nudgeKind: RecoveryNudgeKind;
  business_name: string;
  industry?: string | null;
  decline_reason: string;
  monthly_revenue?: number | null;
  revenue_target?: number | null;
  time_in_business?: number | null;
  months_target?: number | null;
  credit_score?: number | null;
  credit_target?: number | null;
  existing_debt?: number | null;
  bank_statement_months?: number | null;
  readiness_score: number;
  stage: string;
  days_in_pipeline: number;
  loan_amount?: number | null;
  prior_message_summary?: string | null;
};
