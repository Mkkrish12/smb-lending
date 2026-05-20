import type { Applicant, ApplicantStage, DeclineDetailsStored, ImprovementPlanStored } from "./types";

export type DeclinedApplicantRow = {
  id: string;
  created_at: string;
  business_name: string;
  contact_email: string | null;
  contact_name: string | null;
  monthly_revenue: string | number | null;
  time_in_business: number | null;
  credit_score: number | null;
  loan_amount: string | number | null;
  decline_reason: string;
  decline_details: unknown;
  stage: string;
  readiness_score: number;
  last_contact_at: string | null;
  next_contact_at: string | null;
  improvement_plan: unknown;
};

const STAGES: ApplicantStage[] = [
  "new",
  "advanced",
  "needs_info",
  "hold",
  "declined",
  "nurture_30",
  "nurture_60",
  "ready",
  "recovered",
  "won",
  "closed_lost",
];

function asStage(s: string): ApplicantStage {
  return STAGES.includes(s as ApplicantStage) ? (s as ApplicantStage) : "declined";
}

function daysBetween(fromIso: string): number {
  const from = new Date(fromIso).getTime();
  return Math.max(0, Math.floor((Date.now() - from) / (24 * 60 * 60 * 1000)));
}

function parseDetails(raw: unknown): DeclineDetailsStored | null {
  if (!raw || typeof raw !== "object") return null;
  return raw as DeclineDetailsStored;
}

function parsePlan(raw: unknown): ImprovementPlanStored | null {
  if (!raw || typeof raw !== "object") return null;
  const o = raw as Record<string, unknown>;
  if (!Array.isArray(o.steps)) return null;
  return raw as ImprovementPlanStored;
}

export function mapRowToApplicant(row: DeclinedApplicantRow): Applicant {
  const monthly =
    row.monthly_revenue == null
      ? null
      : typeof row.monthly_revenue === "string"
        ? Number(row.monthly_revenue)
        : row.monthly_revenue;
  const loan =
    row.loan_amount == null
      ? null
      : typeof row.loan_amount === "string"
        ? Number(row.loan_amount)
        : row.loan_amount;

  return {
    id: row.id,
    createdAt: row.created_at,
    business_name: row.business_name,
    contact_email: row.contact_email,
    contact_name: row.contact_name,
    monthly_revenue: monthly,
    time_in_business: row.time_in_business,
    credit_score: row.credit_score,
    loan_amount: loan,
    decline_reason: row.decline_reason,
    decline_details: parseDetails(row.decline_details),
    stage: asStage(row.stage),
    readiness_score: row.readiness_score ?? 0,
    last_contact_at: row.last_contact_at,
    next_contact_at: row.next_contact_at,
    improvement_plan: parsePlan(row.improvement_plan),
    daysInPipeline: daysBetween(row.created_at),
    readyInDays: null,
    refundedAt: null,
  };
}
