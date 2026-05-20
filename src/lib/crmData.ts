import { getSupabaseAdmin } from "./supabaseAdmin";
import type { ContactEventRow } from "./applicantQueries";
import { getFullMessageFromEvent } from "./contactEventUtils";
import { detectSentiment } from "./sentiment";
import type { CRMLead, ConversationMessage, ScheduledAction } from "./crm-seed";
import { CS_REPS } from "./crm-seed";

const CRM_STAGE_MAP: Record<string, CRMLead["stage"]> = {
  new: "declined",
  declined: "declined",
  needs_info: "nurture_30",
  nurture_30: "nurture_30",
  hold: "nurture_60",
  nurture_60: "nurture_60",
  advanced: "ready",
  ready: "ready",
  recovered: "won",
  won: "won",
  closed_lost: "declined",
};

type ApplicantRow = {
  id: string;
  business_name: string;
  contact_name: string | null;
  contact_email: string | null;
  monthly_revenue: number | null;
  time_in_business: number | null;
  credit_score: number | null;
  loan_amount: number | null;
  decline_reason: string | null;
  decline_details: Record<string, unknown> | null;
  stage: string | null;
  readiness_score: number | null;
  created_at: string;
  last_contact_at: string | null;
  next_contact_at: string | null;
};

function daysBetween(iso: string): number {
  const from = new Date(iso).getTime();
  return Math.max(0, Math.floor((Date.now() - from) / 86400000));
}

function hashToIndex(id: string, mod: number): number {
  let n = 0;
  for (let i = 0; i < id.length; i++) n = (n * 31 + id.charCodeAt(i)) % 1_000_000;
  return n % mod;
}

function toScheduledActions(row: ApplicantRow): ScheduledAction[] {
  const actions: ScheduledAction[] = [];
  if (row.created_at) {
    actions.push({
      id: `${row.id}-decline`,
      day: 0,
      label: "Decline message sent by Bethany",
      date: row.created_at.slice(0, 10),
      status: "done",
      type: "auto",
    });
  }
  if (row.next_contact_at) {
    const due = new Date(row.next_contact_at).getTime();
    const now = Date.now();
    const status: ScheduledAction["status"] = due < now ? "overdue" : "upcoming";
    actions.push({
      id: `${row.id}-next`,
      day: null,
      label: "Bethany follow-up",
      date: row.next_contact_at.slice(0, 10),
      status,
      type: "auto",
    });
  }
  return actions;
}

function eventToConversation(ev: ContactEventRow, idx: number): ConversationMessage {
  const msg = getFullMessageFromEvent(ev);
  const sender = ev.event_type === "reply" ? "applicant" : "fin";
  const sentiment = sender === "applicant" ? detectSentiment(msg) : undefined;
  return {
    id: ev.id || `evt-${idx}`,
    sender,
    message: msg || "Event logged",
    timestamp: ev.created_at,
    channel: ev.event_type === "vapi_call" ? "call" : "email",
    sentiment,
  };
}

export async function listCRMLeadsFromDb(): Promise<CRMLead[]> {
  const supa = getSupabaseAdmin();
  if (!supa) return [];

  const { data: applicants, error } = await supa
    .from("declined_applicants")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw error;
  const rows = (applicants ?? []) as ApplicantRow[];
  if (rows.length === 0) return [];

  const ids = rows.map((r) => r.id);
  const { data: events } = await supa
    .from("contact_events")
    .select("*")
    .in("applicant_id", ids)
    .order("created_at", { ascending: true });
  const evRows = (events ?? []) as ContactEventRow[];

  const eventsByApplicant = new Map<string, ContactEventRow[]>();
  for (const ev of evRows) {
    const arr = eventsByApplicant.get(ev.applicant_id) ?? [];
    arr.push(ev);
    eventsByApplicant.set(ev.applicant_id, arr);
  }

  return rows.map((r) => {
    const dd = (r.decline_details ?? {}) as Record<string, unknown>;
    const crmStage = CRM_STAGE_MAP[r.stage ?? "declined"] ?? "declined";
    const contactEvents = eventsByApplicant.get(r.id) ?? [];
    const conversation = contactEvents.map(eventToConversation);
    const likelihood = Math.max(25, Math.min(99, (r.readiness_score ?? 0) + (crmStage === "ready" ? 10 : 0)));
    return {
      id: r.id,
      business_name: r.business_name,
      contact_name: r.contact_name ?? "Unknown owner",
      contact_email: r.contact_email ?? undefined,
      industry: typeof dd.industry === "string" ? dd.industry : "Unknown",
      location: "—",
      monthly_revenue: Number(r.monthly_revenue ?? 0),
      time_in_business: Number(r.time_in_business ?? 0),
      credit_score: Number(r.credit_score ?? 0),
      loan_amount: Number(r.loan_amount ?? 0),
      decline_reason: r.decline_reason ?? "Pending triage review",
      decline_details: {
        revenue_target: Number(dd.revenue_target ?? r.monthly_revenue ?? 0),
        credit_target: Number(dd.credit_target ?? r.credit_score ?? 0),
        months_target: Number(dd.months_target ?? r.time_in_business ?? 0),
      },
      stage: crmStage,
      readiness_score: Number(r.readiness_score ?? 0),
      likelihood_score: likelihood,
      assigned_to: CS_REPS[hashToIndex(r.id, CS_REPS.length)],
      created_at: r.created_at,
      last_contact_at: r.last_contact_at ?? r.created_at,
      next_contact_at: r.next_contact_at ?? new Date(Date.now() + 7 * 86400000).toISOString(),
      days_in_pipeline: daysBetween(r.created_at),
      conversation,
      notes: [],
      scheduled_actions: toScheduledActions(r),
    };
  });
}
