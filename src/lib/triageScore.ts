/**
 * Industry-standard SMB lending scorecard.
 * Inspired by lenders such as OnDeck, Kabbage, and BlueVine.
 * Five weighted components totalling 100 points.
 */

export type ScoreBreakdown = {
  credit: number;          // 0–25
  timeInBusiness: number;  // 0–20
  loanToRevenue: number;   // 0–25
  debtCoverage: number;    // 0–20
  revenueStability: number;// 0–10
};

export type TriageScoreResult = {
  score: number;
  tier: string;
  recommendation: "ADVANCE" | "HOLD" | "DECLINE" | "NEEDS_INFO";
  breakdown: ScoreBreakdown;
};

export type TriageScoreInputs = {
  credit_score: number | null | undefined;
  time_in_business_months: number | null | undefined;
  monthly_revenue: number | null | undefined;
  loan_amount: number | null | undefined;
  existing_debt: number | null | undefined;
};

// ─── Component scorers ────────────────────────────────────────────────────────

function creditPoints(cs: number): number {
  if (cs >= 720) return 25;
  if (cs >= 680) return 20;
  if (cs >= 640) return 15;
  if (cs >= 600) return 10;
  if (cs >= 560) return 5;
  return 0;
}

function timePoints(months: number): number {
  if (months >= 60) return 20;
  if (months >= 36) return 15;
  if (months >= 24) return 10;
  if (months >= 12) return 5;
  return 0;
}

function loanToRevenuePoints(ratio: number): number {
  if (ratio <= 2) return 25;
  if (ratio <= 3) return 20;
  if (ratio <= 5) return 15;
  if (ratio <= 7) return 10;
  if (ratio <= 10) return 5;
  return 0;
}

function debtCoveragePoints(monthly_revenue: number, existing_debt: number): number {
  if (existing_debt <= 0) return 20;
  const monthly_payment = existing_debt / 24; // assume 2-year payoff
  const available = monthly_revenue * 0.15;   // 15% SMB profit margin
  const ratio = available / monthly_payment;
  if (ratio >= 2.0) return 20;
  if (ratio >= 1.5) return 15;
  if (ratio >= 1.0) return 10;
  if (ratio >= 0.5) return 5;
  return 0;
}

function revenueStabilityPoints(monthly_revenue: number): number {
  if (monthly_revenue >= 50_000) return 10;
  if (monthly_revenue >= 25_000) return 7;
  if (monthly_revenue >= 10_000) return 4;
  return 2;
}

// ─── Tier and recommendation ──────────────────────────────────────────────────

export function tierFromScore(score: number): string {
  if (score >= 75) return "A";
  if (score >= 60) return "B+";
  if (score >= 45) return "B";
  if (score >= 30) return "C";
  return "D";
}

export function recommendationFromScore(
  score: number,
  missingRevenue: boolean,
  missingCredit: boolean,
): "ADVANCE" | "HOLD" | "DECLINE" | "NEEDS_INFO" {
  if (missingRevenue || missingCredit) return "NEEDS_INFO";
  if (score >= 60) return "ADVANCE";
  if (score >= 35) return "HOLD";
  return "DECLINE";
}

// ─── Main export ──────────────────────────────────────────────────────────────

export function calculateTriageScore(inputs: TriageScoreInputs): TriageScoreResult {
  const rev = inputs.monthly_revenue ?? 0;
  const cs = inputs.credit_score ?? 0;
  const months = inputs.time_in_business_months ?? 0;
  const loan = inputs.loan_amount ?? 0;
  const debt = inputs.existing_debt ?? 0;

  const missingRevenue = rev <= 0;
  const missingCredit = cs <= 0;

  if (missingRevenue || missingCredit) {
    const breakdown: ScoreBreakdown = {
      credit: 0,
      timeInBusiness: timePoints(months),
      loanToRevenue: 0,
      debtCoverage: 0,
      revenueStability: 0,
    };
    return { score: 0, tier: "—", recommendation: "NEEDS_INFO", breakdown };
  }

  const ratio = rev > 0 && loan > 0 ? loan / rev : 0;

  const breakdown: ScoreBreakdown = {
    credit: creditPoints(cs),
    timeInBusiness: timePoints(months),
    loanToRevenue: loan > 0 ? loanToRevenuePoints(ratio) : 0,
    debtCoverage: debtCoveragePoints(rev, debt),
    revenueStability: revenueStabilityPoints(rev),
  };

  const score =
    breakdown.credit +
    breakdown.timeInBusiness +
    breakdown.loanToRevenue +
    breakdown.debtCoverage +
    breakdown.revenueStability;

  return {
    score,
    tier: tierFromScore(score),
    recommendation: recommendationFromScore(score, missingRevenue, missingCredit),
    breakdown,
  };
}
