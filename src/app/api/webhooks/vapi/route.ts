import { NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabaseAdmin";
import { isVapiServerAuthorized } from "@/lib/vapiAuth";

type VapiStructuredOutput = {
  applicant_id?: string;
  monthly_revenue_reported?: number;
  credit_score_band?: string;
  time_in_business_months?: number;
  existing_debt?: number;
  financing_purpose?: string;
  eligibility_assessment?: string;
  readiness_score_estimate?: number;
  top_gap?: string;
  recommended_product?: string;
  open_to_reapply?: boolean;
  call_sentiment?: string;
  call_summary?: string;
  next_action?: string;
};

function dig(obj: unknown, ...keys: string[]): unknown {
  let cur = obj;
  for (const k of keys) {
    if (!cur || typeof cur !== "object") return undefined;
    cur = (cur as Record<string, unknown>)[k];
  }
  return cur;
}

function str(v: unknown): string | null {
  return typeof v === "string" && v.length > 0 ? v : null;
}

function findApplicantId(obj: unknown, depth = 0): string | null {
  if (depth > 12 || obj == null || typeof obj !== "object") return null;
  const o = obj as Record<string, unknown>;
  if (typeof o.applicant_id === "string" && o.applicant_id.length > 0) return o.applicant_id;
  for (const k of Object.keys(o)) {
    const found = findApplicantId(o[k], depth + 1);
    if (found) return found;
  }
  return null;
}

function extractStructuredOutput(payload: unknown): VapiStructuredOutput | null {
  if (!payload || typeof payload !== "object") return null;
  const o = payload as Record<string, unknown>;

  // Vapi sends structured output in several possible locations
  const candidates = [
    o.structuredData,
    o.structured_data,
    dig(o, "message", "structuredData"),
    dig(o, "message", "structured_data"),
    dig(o, "analysis", "structuredData"),
    dig(o, "call", "analysis", "structuredData"),
    dig(o, "message", "call", "analysis", "structuredData"),
  ];

  for (const c of candidates) {
    if (c && typeof c === "object") {
      return c as VapiStructuredOutput;
    }
  }
  return null;
}

function extractTranscript(payload: unknown): string | null {
  if (!payload || typeof payload !== "object") return null;
  const o = payload as Record<string, unknown>;
  return (
    str(dig(o, "message", "transcript")) ??
    str(dig(o, "message", "call", "transcript")) ??
    str(o.transcript) ??
    null
  );
}

function extractCallId(payload: unknown): string {
  if (!payload || typeof payload !== "object") return "unknown";
  const o = payload as Record<string, unknown>;
  return (
    str(o.callId) ??
    str(dig(o, "call", "id")) ??
    str(dig(o, "message", "callId")) ??
    str(dig(o, "message", "call", "id")) ??
    "unknown"
  );
}

function eventType(payload: unknown): string {
  if (!payload || typeof payload !== "object") return "vapi_webhook";
  const o = payload as Record<string, unknown>;
  return str(dig(o, "message", "type")) ?? str(o.type) ?? "vapi_webhook";
}

function buildPreview(structured: VapiStructuredOutput | null, transcript: string | null): string {
  if (structured?.call_summary) return structured.call_summary;
  if (transcript) return transcript.slice(0, 280);
  return "Vapi call completed";
}

export async function POST(req: Request) {
  if (!isVapiServerAuthorized(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let payload: unknown;
  try {
    payload = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const supa = getSupabaseAdmin();
  if (!supa) {
    return NextResponse.json({ ok: true, logged: false });
  }

  const structured = extractStructuredOutput(payload);
  const transcript = extractTranscript(payload);
  const call_id = extractCallId(payload);
  const type = eventType(payload);

  // Resolve applicant_id: prefer from structured output, then scan full payload
  const applicant_id =
    structured?.applicant_id?.trim() || findApplicantId(payload) || null;

  if (!applicant_id) {
    return NextResponse.json({ ok: true, logged: false, reason: "no applicant_id" });
  }

  const preview = buildPreview(structured, transcript);

  await supa.from("contact_events").insert({
    applicant_id,
    event_type: "vapi_call",
    message_preview: preview.slice(0, 280),
    metadata: {
      vapi_call_id: call_id,
      event: type,
      structured,
      transcript: transcript?.slice(0, 4000) ?? null,
    },
  });

  // If structured output has revenue / credit / time data, patch the applicant row
  if (structured) {
    const patch: Record<string, unknown> = {};

    if (structured.monthly_revenue_reported != null)
      patch.monthly_revenue = structured.monthly_revenue_reported;
    if (structured.time_in_business_months != null)
      patch.time_in_business = structured.time_in_business_months;
    if (structured.existing_debt != null) {
      // merge into decline_details JSONB
      const { data: row } = await supa
        .from("declined_applicants")
        .select("decline_details")
        .eq("id", applicant_id)
        .maybeSingle();
      const existing = (row?.decline_details as Record<string, unknown>) ?? {};
      patch.decline_details = { ...existing, existing_debt: structured.existing_debt };
    }
    if (structured.readiness_score_estimate != null)
      patch.readiness_score = Math.round(structured.readiness_score_estimate);

    if (Object.keys(patch).length > 0) {
      await supa.from("declined_applicants").update(patch).eq("id", applicant_id);
    }
  }

  return NextResponse.json({ ok: true, logged: true });
}
