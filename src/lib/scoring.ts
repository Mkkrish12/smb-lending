import type { ApplicantStage } from "./types";

export type ScoringInput = {
  monthly_revenue?: number | null;
  credit_score?: number | null;
  time_in_business?: number | null;
  decline_details?: {
    revenue_target?: number;
    credit_target?: number;
    months_target?: number;
  } | null;
};

/**
 * Weighted average: revenue 40%, credit 35%, time in business 25%.
 * Each ratio clamped at 1.0. Returns 0–100.
 */
export function calculateReadinessScore(applicant: ScoringInput): number {
  const scores: { weight: number; value: number }[] = [];

  const revT = applicant.decline_details?.revenue_target;
  const rev = applicant.monthly_revenue;
  if (revT && rev != null && revT > 0) {
    const progress = Number(rev) / revT;
    scores.push({ weight: 0.4, value: Math.min(progress, 1) });
  }

  const creditT = applicant.decline_details?.credit_target;
  const credit = applicant.credit_score;
  if (creditT && credit != null && creditT > 0) {
    const progress = Number(credit) / creditT;
    scores.push({ weight: 0.35, value: Math.min(progress, 1) });
  }

  const monthsT = applicant.decline_details?.months_target;
  const months = applicant.time_in_business;
  if (monthsT && months != null && monthsT > 0) {
    const progress = Number(months) / monthsT;
    scores.push({ weight: 0.25, value: Math.min(progress, 1) });
  }

  if (scores.length === 0) return 0;

  const total = scores.reduce((sum, s) => sum + s.weight * s.value, 0);
  const totalWeight = scores.reduce((sum, s) => sum + s.weight, 0);
  return Math.round((total / totalWeight) * 100);
}

const READY_THRESHOLD = 85;

export function maybePromoteToReady(
  stage: ApplicantStage,
  score: number
): ApplicantStage {
  if (stage === "won" || stage === "recovered" || stage === "closed_lost") return stage;
  if (score >= READY_THRESHOLD) return "ready";
  return stage;
}

export function isReadyScore(score: number): boolean {
  return score >= READY_THRESHOLD;
}
