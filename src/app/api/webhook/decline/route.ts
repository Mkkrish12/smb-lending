import { NextResponse } from "next/server";
import { runRecoveryAgent } from "@/lib/agent/runRecoveryAgent";
import { addDaysIso } from "@/lib/dates";
import { deriveDeclineTargets } from "@/lib/fundwellCriteria";
import { fireN8nWebhook } from "@/lib/n8n";
import { calculateReadinessScore, maybePromoteToReady } from "@/lib/scoring";
import { getSupabaseAdmin } from "@/lib/supabaseAdmin";
import type { DeclineDetailsStored } from "@/lib/types";

type DeclineBody = {
  business_name?: string;
  contact_email?: string;
  contact_name?: string;
  contact_phone?: string;
  monthly_revenue?: number;
  time_in_business?: number;
  credit_score?: number;
  loan_amount?: number;
  decline_reason?: string;
  industry?: string;
  existing_debt?: number;
  bank_statement_months?: number;
};

export async function POST(req: Request) {
  const supa = getSupabaseAdmin();
  if (!supa) {
    return NextResponse.json(
      { error: "Supabase is not configured. Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY." },
      { status: 503 }
    );
  }

  let body: DeclineBody;
  try {
    body = (await req.json()) as DeclineBody;
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const business_name = body.business_name?.trim();
  if (!business_name) {
    return NextResponse.json({ error: "business_name is required" }, { status: 400 });
  }
  const decline_reason = body.decline_reason?.trim() || "Incomplete Documentation";
  const monthly_revenue = body.monthly_revenue ?? null;
  const time_in_business = body.time_in_business ?? null;
  const credit_score = body.credit_score ?? null;
  const loan_amount = body.loan_amount ?? null;

  const targets = deriveDeclineTargets(decline_reason, {
    monthly_revenue,
    time_in_business,
    credit_score,
  });

  const decline_details: DeclineDetailsStored = {
    ...targets,
    industry: body.industry?.trim() || undefined,
    existing_debt: body.existing_debt ?? undefined,
    bank_statement_months: body.bank_statement_months ?? undefined,
    contact_phone: body.contact_phone?.trim() || undefined,
  };

  const score = calculateReadinessScore({
    monthly_revenue,
    credit_score,
    time_in_business,
    decline_details,
  });

  const stage = maybePromoteToReady("declined", score);

  const agent = await runRecoveryAgent({
    nudgeKind: "decline_day0",
    business_name,
    industry: decline_details.industry ?? null,
    decline_reason,
    monthly_revenue,
    revenue_target: targets.revenue_target,
    time_in_business,
    months_target: targets.months_target,
    credit_score,
    credit_target: targets.credit_target,
    existing_debt: decline_details.existing_debt ?? null,
    bank_statement_months: decline_details.bank_statement_months ?? null,
    readiness_score: score,
    stage,
    days_in_pipeline: 0,
    loan_amount,
  });

  const improvement_plan = {
    steps: agent.improvement_plan,
    product_bucket: agent.product_bucket,
    suggested_reapply: agent.suggested_reapply,
  };

  const now = new Date().toISOString();
  const next_contact_at = addDaysIso(30);

  const { data: row, error: insertError } = await supa
    .from("declined_applicants")
    .insert({
      business_name,
      contact_email: body.contact_email?.trim() || null,
      contact_name: body.contact_name?.trim() || null,
      monthly_revenue,
      time_in_business,
      credit_score,
      loan_amount,
      decline_reason,
      decline_details,
      stage,
      readiness_score: score,
      last_contact_at: now,
      next_contact_at,
      improvement_plan,
    })
    .select("id")
    .single();

  if (insertError || !row) {
    return NextResponse.json(
      { error: insertError?.message ?? "Insert failed" },
      { status: 500 }
    );
  }

  const applicantId = row.id as string;

  await supa.from("contact_events").insert({
    applicant_id: applicantId,
    event_type: "agent_message",
    message_preview: agent.agent_message.slice(0, 280),
    metadata: {
      full_message: agent.agent_message,
      product_bucket: agent.product_bucket,
      suggested_reapply: agent.suggested_reapply,
    },
  });

  fireN8nWebhook({
    type: "decline_webhook",
    applicant_id: applicantId,
    business_name,
    decline_reason,
  });

  return NextResponse.json({
    success: true,
    applicant_id: applicantId,
    preview: agent.agent_message,
    improvement_plan,
    product_bucket: agent.product_bucket,
    readiness_score: score,
    stage,
  });
}
