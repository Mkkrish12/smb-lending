import { NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabaseAdmin";

type CallSummaryBody = {
  applicant_id: string;
  vapi_call_id?: string;
  transcript?: string;
  summary?: string;
  structured?: Record<string, unknown>;
  ended_reason?: string;
};

export async function POST(req: Request) {
  let body: CallSummaryBody;
  try {
    body = (await req.json()) as CallSummaryBody;
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const { applicant_id, vapi_call_id, transcript, summary, structured, ended_reason } = body;
  if (!applicant_id) {
    return NextResponse.json({ error: "applicant_id required" }, { status: 400 });
  }

  const supa = getSupabaseAdmin();
  if (!supa) {
    return NextResponse.json({ ok: true, saved: false });
  }

  const s = structured ?? {};
  const callSummary =
    typeof s.call_summary === "string" ? s.call_summary
      : summary ?? null;

  const preview = callSummary ?? transcript?.slice(0, 280) ?? "Vapi call ended";

  const { error: insertErr } = await supa.from("contact_events").insert({
    applicant_id,
    event_type: "vapi_call",
    message_preview: String(preview).slice(0, 280),
    metadata: {
      vapi_call_id: vapi_call_id ?? null,
      event: "end-of-call-report",
      ended_reason: ended_reason ?? null,
      structured: structured ?? null,
      transcript: transcript?.slice(0, 4000) ?? null,
    },
  });

  if (insertErr) {
    console.error("contact_events insert error:", insertErr.message);
  }

  // --- Patch applicant row from structured output ---
  if (Object.keys(s).length > 0) {
    const patch: Record<string, unknown> = {};

    // Top-level numeric fields
    if (s.monthly_revenue_reported != null)
      patch.monthly_revenue = Number(s.monthly_revenue_reported);
    if (s.time_in_business_months != null)
      patch.time_in_business = Number(s.time_in_business_months);
    if (s.readiness_score_estimate != null)
      patch.readiness_score = Math.round(Number(s.readiness_score_estimate));

    // If the agent got a numeric credit score, update it
    if (s.credit_score_reported != null && Number(s.credit_score_reported) > 0)
      patch.credit_score = Number(s.credit_score_reported);

    // Extra fields stored in decline_details JSONB
    const detailPatch: Record<string, unknown> = {};
    if (s.existing_debt != null) detailPatch.existing_debt = Number(s.existing_debt);
    if (s.financing_purpose && typeof s.financing_purpose === "string")
      detailPatch.financing_purpose = s.financing_purpose;
    if (s.top_gap && typeof s.top_gap === "string")
      detailPatch.top_gap = s.top_gap;
    if (s.recommended_product && typeof s.recommended_product === "string")
      detailPatch.recommended_product = s.recommended_product;

    if (Object.keys(detailPatch).length > 0) {
      // Merge with existing decline_details by reading current row first
      const { data: existing } = await supa
        .from("declined_applicants")
        .select("decline_details")
        .eq("id", applicant_id)
        .single();
      const prev = (existing?.decline_details ?? {}) as Record<string, unknown>;
      patch.decline_details = { ...prev, ...detailPatch };
    }

    if (Object.keys(patch).length > 0) {
      const { error: patchErr } = await supa
        .from("declined_applicants")
        .update(patch)
        .eq("id", applicant_id);
      if (patchErr) console.error("applicant patch error:", patchErr.message);
    }
  }

  return NextResponse.json({ ok: true, saved: true });
}
