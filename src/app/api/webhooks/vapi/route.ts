import { NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabaseAdmin";
import { isVapiServerAuthorized } from "@/lib/vapiAuth";

function findApplicantId(obj: unknown, depth = 0): string | null {
  if (depth > 12 || obj == null) return null;
  if (typeof obj === "string") return null;
  if (typeof obj !== "object") return null;
  const o = obj as Record<string, unknown>;
  if (typeof o.applicant_id === "string" && o.applicant_id.length > 0) {
    return o.applicant_id;
  }
  for (const k of Object.keys(o)) {
    const v = o[k];
    const found = findApplicantId(v, depth + 1);
    if (found) return found;
  }
  return null;
}

function callObjectId(call: unknown): string | null {
  if (!call || typeof call !== "object") return null;
  const c = call as Record<string, unknown>;
  return typeof c.id === "string" && c.id.length > 0 ? c.id : null;
}

/** Prefer explicit Vapi shapes so we do not pick unrelated UUIDs from the payload. */
function findCallId(payload: unknown): string | null {
  if (!payload || typeof payload !== "object") return null;
  const o = payload as Record<string, unknown>;
  if (typeof o.callId === "string" && o.callId.length > 0) return o.callId;
  const topCall = callObjectId(o.call);
  if (topCall) return topCall;
  const msg = o.message;
  if (msg && typeof msg === "object") {
    const m = msg as Record<string, unknown>;
    if (typeof m.callId === "string" && m.callId.length > 0) return m.callId;
    const nested = callObjectId(m.call);
    if (nested) return nested;
  }
  return null;
}

function findTranscriptSnippet(obj: unknown, depth = 0): string | null {
  if (depth > 12 || obj == null) return null;
  if (typeof obj === "string" && obj.length > 40) return obj.slice(0, 280);
  if (typeof obj !== "object") return null;
  const o = obj as Record<string, unknown>;
  const keys = ["transcript", "summary", "analysis", "recordingUrl", "endedReason"];
  for (const k of keys) {
    const v = o[k];
    if (typeof v === "string" && v.length > 0) return v.slice(0, 280);
  }
  for (const key of Object.keys(o)) {
    const found = findTranscriptSnippet(o[key], depth + 1);
    if (found) return found;
  }
  return null;
}

function eventLabel(payload: unknown): string {
  if (!payload || typeof payload !== "object") return "vapi_webhook";
  const o = payload as Record<string, unknown>;
  const msg = o.message;
  if (msg && typeof msg === "object") {
    const m = msg as Record<string, unknown>;
    if (typeof m.type === "string") return m.type;
  }
  if (typeof o.type === "string") return o.type;
  return "vapi_webhook";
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

  const applicant_id = findApplicantId(payload);
  const call_id = findCallId(payload) ?? "unknown";
  const snippet = findTranscriptSnippet(payload) ?? eventLabel(payload);

  if (applicant_id) {
    await supa.from("contact_events").insert({
      applicant_id,
      event_type: "vapi_call",
      message_preview: snippet.slice(0, 280),
      metadata: {
        vapi_call_id: call_id,
        event: eventLabel(payload),
        payload_excerpt: JSON.stringify(payload).slice(0, 2000),
      },
    });
  }

  return NextResponse.json({ ok: true, logged: Boolean(applicant_id) });
}
