export type ApplicantStage =
  | "new"
  | "advanced"
  | "needs_info"
  | "hold"
  | "declined"
  | "nurture_30"
  | "nurture_60"
  | "ready"
  | "recovered"
  | "won"
  | "closed_lost";

export type ImprovementPlanStored = {
  steps: Array<{ title: string; detail: string; icon_hint?: string }>;
  product_bucket?: string;
  suggested_reapply?: string;
};

export type DeclineDetailsStored = {
  revenue_target?: number;
  credit_target?: number;
  months_target?: number;
  industry?: string;
  existing_debt?: number;
  bank_statement_months?: number;
  /** E.164 phone for outbound Vapi calls */
  contact_phone?: string;
};

export type Applicant = {
  id: string;
  createdAt: string; // ISO

  business_name: string;
  contact_email?: string | null;
  contact_name?: string | null;

  monthly_revenue?: number | null;
  time_in_business?: number | null; // months
  credit_score?: number | null;
  loan_amount?: number | null;

  decline_reason: string;
  decline_details?: DeclineDetailsStored | null;

  stage: ApplicantStage;
  readiness_score: number; // 0-100
  last_contact_at?: string | null;
  next_contact_at?: string | null;

  improvement_plan?: ImprovementPlanStored | null;

  // UI helpers for the seed/demo experience.
  daysInPipeline: number;
  readyInDays?: number | null; // used for "Avg. Days to Ready"
  refundedAt?: string | null; // used for "Re-funded This Month"
};

