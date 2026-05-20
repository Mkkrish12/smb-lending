import { NextResponse } from "next/server";
import { getApplicantByIdFromDb, listContactEvents } from "@/lib/applicantQueries";
import { getApplicantById } from "@/lib/seed";
import { getSupabaseAdmin } from "@/lib/supabaseAdmin";
import type { ApplicantStage, DeclineDetailsStored } from "@/lib/types";

const STAGES: ApplicantStage[] = [
  "new",
  "advanced",
  "needs_info",
  "hold",
  "declined",
  "nurture_30",
  "nurture_60",
  "ready",
  "recovered",
  "won",
  "closed_lost",
];

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  try {
    const supa = getSupabaseAdmin();
    if (supa) {
      const applicant = await getApplicantByIdFromDb(id);
      if (!applicant) {
        return NextResponse.json({ error: "Not found" }, { status: 404 });
      }
      const events = await listContactEvents(id);
      return NextResponse.json({ applicant, events, source: "supabase" as const });
    }

    const seed = getApplicantById(id);
    if (!seed) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }
    return NextResponse.json({
      applicant: seed,
      events: [] as unknown[],
      source: "seed" as const,
    });
  } catch (e) {
    const message = e instanceof Error ? e.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

type PatchBody = {
  stage?: string;
  contact_phone?: string | null;
};

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const supa = getSupabaseAdmin();
  if (!supa) {
    return NextResponse.json({ error: "Supabase is not configured." }, { status: 503 });
  }

  let body: PatchBody;
  try {
    body = (await req.json()) as PatchBody;
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const hasStage = body.stage !== undefined && body.stage !== "";
  const hasPhone = body.contact_phone !== undefined;
  if (!hasStage && !hasPhone) {
    return NextResponse.json(
      { error: "Provide stage and/or contact_phone" },
      { status: 400 }
    );
  }

  if (hasStage && !STAGES.includes(body.stage as ApplicantStage)) {
    return NextResponse.json({ error: "Invalid stage" }, { status: 400 });
  }

  try {
    const prev = await getApplicantByIdFromDb(id);
    if (!prev) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    const updatePayload: Record<string, unknown> = {};

    if (hasPhone) {
      const raw =
        body.contact_phone === null ? "" : String(body.contact_phone ?? "");
      const phone = raw.trim();
      const next: DeclineDetailsStored = { ...(prev.decline_details ?? {}) };
      if (phone) next.contact_phone = phone;
      else delete next.contact_phone;
      updatePayload.decline_details = next;
    }

    if (hasStage) {
      updatePayload.stage = body.stage as ApplicantStage;
    }

    const { error: updErr } = await supa
      .from("declined_applicants")
      .update(updatePayload)
      .eq("id", id);
    if (updErr) {
      return NextResponse.json({ error: updErr.message }, { status: 500 });
    }

    if (hasStage && prev.stage !== body.stage) {
      await supa.from("contact_events").insert({
        applicant_id: id,
        event_type: "stage_change",
        message_preview: `Stage ${prev.stage} → ${body.stage}`,
        metadata: { from: prev.stage, to: body.stage },
      });
    }

    return NextResponse.json({
      success: true,
      ...(hasStage ? { stage: body.stage } : {}),
      ...(hasPhone
        ? {
            contact_phone:
              (updatePayload.decline_details as DeclineDetailsStored)?.contact_phone ??
              null,
          }
        : {}),
    });
  } catch (e) {
    const message = e instanceof Error ? e.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const supa = getSupabaseAdmin();
  if (!supa) {
    return NextResponse.json({ error: "Supabase is not configured." }, { status: 503 });
  }

  try {
    // Delete contact events first (foreign key), then the applicant
    await supa.from("contact_events").delete().eq("applicant_id", id);
    const { error } = await supa.from("declined_applicants").delete().eq("id", id);
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ success: true });
  } catch (e) {
    const message = e instanceof Error ? e.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
