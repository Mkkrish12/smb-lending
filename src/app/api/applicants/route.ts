import { NextResponse } from "next/server";
import { listApplicantsFromDb } from "@/lib/applicantQueries";
import { getSeedApplicants } from "@/lib/seed";
import { deriveDeclineTargets } from "@/lib/fundwellCriteria";
import { calculateReadinessScore, maybePromoteToReady } from "@/lib/scoring";
import { getSupabaseAdmin } from "@/lib/supabaseAdmin";
import type { ApplicantStage } from "@/lib/types";

export async function GET() {
  try {
    const fromDb = await listApplicantsFromDb();
    // Use live DB only when it actually has data; otherwise always show seed so the demo looks alive.
    if (fromDb && fromDb.length > 0) {
      return NextResponse.json({ applicants: fromDb, source: "supabase" as const });
    }
    return NextResponse.json({
      applicants: getSeedApplicants(),
      source: "seed" as const,
    });
  } catch (e) {
    // If Supabase query fails (e.g. table not yet created), fall back to seed silently.
    return NextResponse.json({
      applicants: getSeedApplicants(),
      source: "seed" as const,
    });
  }
}

/** Minimal manual create (no LLM). Use /api/webhook/decline for full agent flow. */
export async function POST(req: Request) {
  const supa = getSupabaseAdmin();
  if (!supa) {
    return NextResponse.json({ error: "Supabase is not configured." }, { status: 503 });
  }

  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const business_name = String(body.business_name ?? "").trim();
  if (!business_name) {
    return NextResponse.json({ error: "business_name is required" }, { status: 400 });
  }

  const decline_reason = String(body.decline_reason ?? "Incomplete Documentation");
  const monthly_revenue =
    body.monthly_revenue != null ? Number(body.monthly_revenue) : null;
  const time_in_business =
    body.time_in_business != null ? Number(body.time_in_business) : null;
  const credit_score = body.credit_score != null ? Number(body.credit_score) : null;
  const loan_amount = body.loan_amount != null ? Number(body.loan_amount) : null;

  const targets = deriveDeclineTargets(decline_reason, {
    monthly_revenue,
    time_in_business,
    credit_score,
  });

  const decline_details = {
    ...targets,
    industry: body.industry != null ? String(body.industry) : undefined,
    existing_debt:
      body.existing_debt != null ? Number(body.existing_debt) : undefined,
    bank_statement_months:
      body.bank_statement_months != null
        ? Number(body.bank_statement_months)
        : undefined,
  };

  const score = calculateReadinessScore({
    monthly_revenue,
    credit_score,
    time_in_business,
    decline_details,
  });

  const stages: ApplicantStage[] = [
    "declined",
    "nurture_30",
    "nurture_60",
    "ready",
    "won",
  ];
  const requested =
    typeof body.stage === "string" && stages.includes(body.stage as ApplicantStage)
      ? (body.stage as ApplicantStage)
      : "declined";
  const stage = maybePromoteToReady(requested, score);

  const { data, error } = await supa
    .from("declined_applicants")
    .insert({
      business_name,
      contact_email: body.contact_email != null ? String(body.contact_email) : null,
      contact_name: body.contact_name != null ? String(body.contact_name) : null,
      monthly_revenue,
      time_in_business,
      credit_score,
      loan_amount,
      decline_reason,
      decline_details,
      stage,
      readiness_score: score,
    })
    .select("id")
    .single();

  if (error || !data) {
    return NextResponse.json({ error: error?.message ?? "Insert failed" }, { status: 500 });
  }

  return NextResponse.json({ success: true, applicant_id: data.id });
}
