import { NextResponse } from "next/server";
import { getApplicantByIdFromDb } from "@/lib/applicantQueries";
import { evaluateLendingEligibility, type EligibilityInput } from "@/lib/eligibility";
import { isVapiServerAuthorized } from "@/lib/vapiAuth";
import {
  parseApplicantIdFromVapiBody,
  parseEligibilityFromVapiBody,
} from "@/lib/vapiToolParse";

async function eligibilityInputFromApplicantId(
  id: string
): Promise<EligibilityInput | null> {
  const a = await getApplicantByIdFromDb(id);
  if (!a) return null;
  return {
    monthly_revenue: a.monthly_revenue,
    credit_score: a.credit_score,
    time_in_business: a.time_in_business,
    decline_reason: a.decline_reason,
    existing_debt: a.decline_details?.existing_debt,
  };
}

/**
 * Vapi function tool target. Configure tool URL in the assistant with the same
 * Bearer / X-Vapi-Secret as VAPI_WEBHOOK_SECRET (or VAPI_TOOL_SECRET).
 */
export async function POST(req: Request) {
  if (!isVapiServerAuthorized(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const fromPayload = parseEligibilityFromVapiBody(body);
  const applicantId = parseApplicantIdFromVapiBody(body);
  const fromDb =
    !fromPayload && applicantId
      ? await eligibilityInputFromApplicantId(applicantId)
      : null;

  const input = fromPayload ?? fromDb;
  if (!input) {
    return NextResponse.json(
      {
        error:
          "Missing fields. Send monthly_revenue, credit_score, time_in_business (months), optional decline_reason / existing_debt — or applicant_id to load from the database.",
      },
      { status: 400 }
    );
  }

  const result = evaluateLendingEligibility(input);
  return NextResponse.json({
    readiness_score: result.readiness_score,
    eligible: result.eligible,
    summary: result.summary,
    gaps: result.gaps,
    product_bucket_hint: result.product_bucket_hint,
  });
}
