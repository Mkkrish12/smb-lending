import { deriveDeclineTargets } from "./fundwellCriteria";
import { calculateReadinessScore, isReadyScore } from "./scoring";
import type { DeclineDetailsStored } from "./types";

export type EligibilityInput = {
  monthly_revenue?: number | null;
  credit_score?: number | null;
  time_in_business?: number | null;
  decline_reason?: string | null;
  existing_debt?: number | null;
};

export type EligibilityResult = {
  readiness_score: number;
  eligible: boolean;
  summary: string;
  gaps: string[];
  product_bucket_hint: string;
  decline_details: DeclineDetailsStored;
};

function suggestProductBucket(
  declineReason: string,
  revenue: number,
  months: number
): string {
  const r = declineReason.toLowerCase();
  if (r.includes("revenue") || revenue < 15000) {
    return "Invoice financing / payment-terms tools or revenue-based financing";
  }
  if (r.includes("debt")) {
    return "Short-term business term loan (after debt paydown plan)";
  }
  if (r.includes("time in business") || months < 12) {
    return "Short-term business term loan once time-in-business milestones are met";
  }
  if (r.includes("credit")) {
    return "Short-term business term loan or business line of credit (as credit improves)";
  }
  return "Business line of credit or short-term business term loan";
}

function buildGaps(input: {
  monthly_revenue: number;
  credit_score: number;
  time_in_business: number;
  targets: { revenue_target: number; credit_target: number; months_target: number };
}): string[] {
  const gaps: string[] = [];
  const { monthly_revenue, credit_score, time_in_business, targets } = input;
  if (targets.revenue_target > 0 && monthly_revenue < targets.revenue_target) {
    gaps.push(
      `Revenue is below the typical target (~$${Math.round(targets.revenue_target).toLocaleString()}/mo).`
    );
  }
  if (targets.credit_target > 0 && credit_score < targets.credit_target) {
    gaps.push(
      `Personal credit is below the soft target (~${Math.round(targets.credit_target)} FICO band).`
    );
  }
  if (targets.months_target > 0 && time_in_business < targets.months_target) {
    gaps.push(
      `Time in business is below the typical bar (~${targets.months_target} months).`
    );
  }
  if (gaps.length === 0) {
    gaps.push("No major gaps versus the current scenario targets — readiness is driven by weighted progress.");
  }
  return gaps;
}

/**
 * Single source for Vapi tools and UI: Fundwell-style targets + same readiness weights as the app.
 */
export function evaluateLendingEligibility(raw: EligibilityInput): EligibilityResult {
  const decline_reason = (raw.decline_reason ?? "Incomplete Documentation").trim();
  const monthly_revenue = raw.monthly_revenue ?? 0;
  const credit_score = raw.credit_score ?? 0;
  const time_in_business = raw.time_in_business ?? 0;

  const targets = deriveDeclineTargets(decline_reason, {
    monthly_revenue,
    credit_score,
    time_in_business,
  });

  const decline_details: DeclineDetailsStored = {
    ...targets,
    existing_debt: raw.existing_debt ?? undefined,
  };

  const readiness_score = calculateReadinessScore({
    monthly_revenue,
    credit_score,
    time_in_business,
    decline_details,
  });

  const eligible = isReadyScore(readiness_score);
  const gaps = buildGaps({
    monthly_revenue,
    credit_score,
    time_in_business,
    targets,
  });

  const product_bucket_hint = suggestProductBucket(
    decline_reason,
    monthly_revenue,
    time_in_business
  );

  const summary = eligible
    ? `Readiness is ${readiness_score}%. This lead meets the typical Fundwell-network bar to re-apply (≥85%). Lead with a clear re-apply CTA.`
    : `Readiness is ${readiness_score}%. Below the 85% re-apply threshold — continue nurture and focus on: ${gaps[0] ?? "core metrics"}.`;

  return {
    readiness_score,
    eligible,
    summary,
    gaps,
    product_bucket_hint,
    decline_details,
  };
}
