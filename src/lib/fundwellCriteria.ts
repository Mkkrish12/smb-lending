/**
 * Fundwell-style bands (soft ranges — agent copy should never imply a single hard cutoff
 * unless it matches these documented bands).
 */

export const REVENUE_FLOOR_TYPICAL = 10_000;

/** Short-term / network-typical personal FICO band (minimums often ~500–550). */
export const CREDIT_TARGET_SOFT_SHORT_TERM = 525;

/** Line-of-credit–style typical minimum (often ~550+). */
export const CREDIT_TARGET_SOFT_LOC = 550;

/** Revenue-based financing — treat soft minimum ~500 (typo "50 Worship" in spec). */
export const CREDIT_TARGET_SOFT_RBF = 500;

/** Many partners accept 6–12 months; use 12 as a common readiness bar. */
export const MONTHS_TARGET_STANDARD = 12;

/** Stronger TIB bar for some products. */
export const MONTHS_TARGET_STRONG = 18;

export type DeclineReasonCode =
  | "Insufficient Revenue"
  | "Low Credit Score"
  | "Time in Business"
  | "High Existing Debt"
  | "Incomplete Documentation";

export type DerivedTargets = {
  revenue_target: number;
  credit_target: number;
  months_target: number;
};

function normalizeReason(reason: string): DeclineReasonCode | "Other" {
  const r = reason.trim();
  if (
    r === "Insufficient Revenue" ||
    r === "Low Credit Score" ||
    r === "Time in Business" ||
    r === "High Existing Debt" ||
    r === "Incomplete Documentation"
  ) {
    return r;
  }
  return "Other";
}

/**
 * Derive numeric targets for progress bars / readiness without inventing arbitrary cutoffs.
 */
export function deriveDeclineTargets(
  declineReason: string,
  input: {
    monthly_revenue?: number | null;
    credit_score?: number | null;
    time_in_business?: number | null;
  }
): DerivedTargets {
  const reason = normalizeReason(declineReason);
  const rev = input.monthly_revenue ?? 0;
  const tib = input.time_in_business ?? 0;
  const fico = input.credit_score ?? 0;

  let revenue_target = REVENUE_FLOOR_TYPICAL;
  let credit_target = CREDIT_TARGET_SOFT_SHORT_TERM;
  let months_target = MONTHS_TARGET_STANDARD;

  switch (reason) {
    case "Insufficient Revenue":
      revenue_target = Math.max(REVENUE_FLOOR_TYPICAL, Math.ceil(rev * 1.2) || REVENUE_FLOOR_TYPICAL);
      credit_target =
        fico >= CREDIT_TARGET_SOFT_LOC ? fico : CREDIT_TARGET_SOFT_SHORT_TERM;
      months_target = tib >= MONTHS_TARGET_STANDARD ? MONTHS_TARGET_STRONG : MONTHS_TARGET_STANDARD;
      break;
    case "Low Credit Score":
      revenue_target = Math.max(REVENUE_FLOOR_TYPICAL, rev || REVENUE_FLOOR_TYPICAL);
      credit_target =
        fico < CREDIT_TARGET_SOFT_SHORT_TERM
          ? CREDIT_TARGET_SOFT_LOC
          : Math.min(700, fico + 40);
      months_target = tib >= MONTHS_TARGET_STANDARD ? MONTHS_TARGET_STRONG : MONTHS_TARGET_STANDARD;
      break;
    case "Time in Business":
      revenue_target = Math.max(REVENUE_FLOOR_TYPICAL, rev || REVENUE_FLOOR_TYPICAL);
      credit_target = Math.max(CREDIT_TARGET_SOFT_SHORT_TERM, fico || CREDIT_TARGET_SOFT_SHORT_TERM);
      months_target =
        tib < MONTHS_TARGET_STANDARD
          ? MONTHS_TARGET_STANDARD
          : MONTHS_TARGET_STRONG;
      break;
    case "High Existing Debt":
      revenue_target = Math.max(REVENUE_FLOOR_TYPICAL, Math.ceil(rev * 1.25) || REVENUE_FLOOR_TYPICAL);
      credit_target = CREDIT_TARGET_SOFT_LOC;
      months_target = MONTHS_TARGET_STANDARD;
      break;
    case "Incomplete Documentation":
      revenue_target = Math.max(REVENUE_FLOOR_TYPICAL, rev || REVENUE_FLOOR_TYPICAL);
      credit_target = Math.max(CREDIT_TARGET_SOFT_SHORT_TERM, fico || CREDIT_TARGET_SOFT_SHORT_TERM);
      months_target = MONTHS_TARGET_STANDARD;
      break;
    default:
      revenue_target = Math.max(REVENUE_FLOOR_TYPICAL, rev || REVENUE_FLOOR_TYPICAL);
      credit_target = Math.max(CREDIT_TARGET_SOFT_SHORT_TERM, fico || CREDIT_TARGET_SOFT_SHORT_TERM);
      months_target = MONTHS_TARGET_STANDARD;
  }

  return { revenue_target, credit_target, months_target };
}

export const DOCUMENT_CHECKLIST_LINES = [
  "3–6 months of business bank statements (some larger requests may want up to 12).",
  "Government-issued photo ID.",
  "Business EIN.",
  "Business formation documents (LLC operating agreement, articles, etc.).",
  "Voided business check for ACH.",
  "Optional for larger tiers: P&L, AR aging, recent tax returns.",
] as const;
