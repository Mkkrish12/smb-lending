import { NextResponse } from "next/server";
import { CRM_SEED_LEADS, getCRMMetrics } from "@/lib/crm-seed";

export async function GET() {
  // Always return seed data — real Supabase join would require additional columns
  // not yet present. Seed provides a fully populated demo.
  const metrics = getCRMMetrics(CRM_SEED_LEADS);
  return NextResponse.json({ leads: CRM_SEED_LEADS, metrics, total: CRM_SEED_LEADS.length });
}
