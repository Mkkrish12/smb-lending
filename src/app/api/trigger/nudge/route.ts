import { NextResponse } from "next/server";
import { runRecoveryAgent } from "@/lib/agent/runRecoveryAgent";
import { addDaysIso } from "@/lib/dates";
import { resolveRecoveryNudgeKind } from "@/lib/nudgeKind";
import { getApplicantByIdFromDb, listContactEvents } from "@/lib/applicantQueries";
import { calculateReadinessScore, maybePromoteToReady } from "@/lib/scoring";
import { getSupabaseAdmin } from "@/lib/supabaseAdmin";

type NudgeBody = {
  applicant_id?: string;
};

export async function POST(req: Request) {
  const supa = getSupabaseAdmin();
  if (!supa) {
    return NextResponse.json(
      { error: "Supabase is not configured." },
      { status: 503 }
    );
  }

  let body: NudgeBody;
  try {
    body = (await req.json()) as NudgeBody;
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const applicant_id = body.applicant_id?.trim();
  if (!applicant_id) {
    return NextResponse.json({ error: "applicant_id is required" }, { status: 400 });
  }

  const applicant = await getApplicantByIdFromDb(applicant_id);
  if (!applicant) {
    return NextResponse.json({ error: "Applicant not found" }, { status: 404 });
  }

  const score = calculateReadinessScore({
    monthly_revenue: applicant.monthly_revenue,
    credit_score: applicant.credit_score,
    time_in_business: applicant.time_in_business,
    decline_details: applicant.decline_details,
  });

  const newStage = maybePromoteToReady(applicant.stage, score);
  const prevStage = applicant.stage;

  const events = await listContactEvents(applicant_id);
  const agentMessages = events.filter((e) => e.event_type === "agent_message");
  const lastPreview =
    agentMessages.at(-1)?.message_preview ?? null;

  const nudgeKind = resolveRecoveryNudgeKind({
    stage: applicant.stage,
    newStage,
    agentMessageCount: agentMessages.length,
    nextContactAt: applicant.next_contact_at,
    daysInPipeline: applicant.daysInPipeline,
  });

  const agent = await runRecoveryAgent({
    nudgeKind,
    business_name: applicant.business_name,
    industry: applicant.decline_details?.industry ?? null,
    decline_reason: applicant.decline_reason,
    monthly_revenue: applicant.monthly_revenue,
    revenue_target: applicant.decline_details?.revenue_target ?? null,
    time_in_business: applicant.time_in_business,
    months_target: applicant.decline_details?.months_target ?? null,
    credit_score: applicant.credit_score,
    credit_target: applicant.decline_details?.credit_target ?? null,
    existing_debt: applicant.decline_details?.existing_debt ?? null,
    bank_statement_months: applicant.decline_details?.bank_statement_months ?? null,
    readiness_score: score,
    stage: newStage,
    days_in_pipeline: applicant.daysInPipeline,
    loan_amount: applicant.loan_amount,
    prior_message_summary: lastPreview,
  });

  const improvement_plan = {
    steps: agent.improvement_plan,
    product_bucket: agent.product_bucket,
    suggested_reapply: agent.suggested_reapply,
  };

  const now = new Date().toISOString();
  const next_contact_at = addDaysIso(30);

  const { error: upErr } = await supa
    .from("declined_applicants")
    .update({
      readiness_score: score,
      stage: newStage,
      last_contact_at: now,
      next_contact_at,
      improvement_plan,
    })
    .eq("id", applicant_id);

  if (upErr) {
    return NextResponse.json({ error: upErr.message }, { status: 500 });
  }

  await supa.from("contact_events").insert({
    applicant_id,
    event_type: "agent_message",
    message_preview: agent.agent_message.slice(0, 280),
    metadata: {
      full_message: agent.agent_message,
      nudge_kind: nudgeKind,
      product_bucket: agent.product_bucket,
    },
  });

  if (newStage !== prevStage) {
    await supa.from("contact_events").insert({
      applicant_id,
      event_type: "stage_change",
      message_preview: `Stage ${prevStage} → ${newStage}`,
      metadata: { from: prevStage, to: newStage },
    });
  }

  return NextResponse.json({
    success: true,
    preview: agent.agent_message,
    readiness_score: score,
    stage: newStage,
  });
}
