import { NextResponse } from "next/server";
import { getApplicantByIdFromDb } from "@/lib/applicantQueries";
import { getSupabaseAdmin } from "@/lib/supabaseAdmin";
import { createOutboundCall } from "@/lib/vapi";
import { vapiConfiguredForCalls } from "@/lib/vapiAuth";

type Body = {
  applicant_id?: string;
  to_e164?: string;
};

function normalizeE164(s: string): string | null {
  const t = s.trim();
  if (!t) return null;
  if (t.startsWith("+")) return t;
  const digits = t.replace(/\D/g, "");
  if (digits.length === 10) return `+1${digits}`;
  if (digits.length >= 10) return `+${digits}`;
  return null;
}

export async function POST(req: Request) {
  if (!vapiConfiguredForCalls()) {
    return NextResponse.json(
      {
        error:
          "Vapi outbound is not configured. Set VAPI_API_KEY, VAPI_ASSISTANT_ID, and VAPI_PHONE_NUMBER_ID.",
      },
      { status: 503 }
    );
  }

  const supa = getSupabaseAdmin();
  if (!supa) {
    return NextResponse.json({ error: "Supabase is not configured." }, { status: 503 });
  }

  let body: Body;
  try {
    body = (await req.json()) as Body;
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

  const fromDetails = applicant.decline_details?.contact_phone;
  const rawPhone = body.to_e164?.trim() || fromDetails;
  const customerE164 = rawPhone ? normalizeE164(rawPhone) : null;
  if (!customerE164) {
    return NextResponse.json(
      {
        error:
          "No valid phone number. Add contact_phone on the applicant (E.164) or pass to_e164 in the request body.",
      },
      { status: 400 }
    );
  }

  const assistantId = process.env.VAPI_ASSISTANT_ID!.trim();
  const phoneNumberId = process.env.VAPI_PHONE_NUMBER_ID!.trim();

  try {
    const call = await createOutboundCall({
      assistantId,
      phoneNumberId,
      customerE164,
      metadata: {
        applicant_id,
        business_name: applicant.business_name,
      },
    });

    await supa.from("contact_events").insert({
      applicant_id,
      event_type: "vapi_call",
      message_preview: `Outbound Vapi call started (${call.id})`,
      metadata: {
        vapi_call_id: call.id,
        status: call.status,
        to: customerE164,
      },
    });

    return NextResponse.json({
      success: true,
      call_id: call.id,
      status: call.status,
    });
  } catch (e) {
    const message = e instanceof Error ? e.message : "Vapi request failed";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
