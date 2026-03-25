import { getSupabaseAdmin } from "./supabaseAdmin";
import { mapRowToApplicant, type DeclinedApplicantRow } from "./mapApplicant";
import type { Applicant, ApplicantStage } from "./types";

export type ContactEventRow = {
  id: string;
  created_at: string;
  applicant_id: string;
  event_type: string | null;
  message_preview: string | null;
  metadata: unknown;
};

export async function listApplicantsFromDb(): Promise<Applicant[] | null> {
  const supa = getSupabaseAdmin();
  if (!supa) return null;
  const { data, error } = await supa
    .from("declined_applicants")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data as DeclinedApplicantRow[]).map(mapRowToApplicant);
}

export async function getApplicantByIdFromDb(id: string): Promise<Applicant | null> {
  const supa = getSupabaseAdmin();
  if (!supa) return null;
  const { data, error } = await supa
    .from("declined_applicants")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  if (error) throw error;
  if (!data) return null;
  return mapRowToApplicant(data as DeclinedApplicantRow);
}

export async function listContactEvents(applicantId: string): Promise<ContactEventRow[]> {
  const supa = getSupabaseAdmin();
  if (!supa) return [];
  const { data, error } = await supa
    .from("contact_events")
    .select("*")
    .eq("applicant_id", applicantId)
    .order("created_at", { ascending: true });
  if (error) throw error;
  return (data ?? []) as ContactEventRow[];
}

export async function updateApplicantStageDb(
  id: string,
  stage: ApplicantStage
): Promise<void> {
  const supa = getSupabaseAdmin();
  if (!supa) throw new Error("Supabase not configured");
  const { error } = await supa.from("declined_applicants").update({ stage }).eq("id", id);
  if (error) throw error;
}
