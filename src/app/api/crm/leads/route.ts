import { NextResponse } from "next/server";
import { getCRMMetrics } from "@/lib/crm-seed";
import { listCRMLeadsFromDb } from "@/lib/crmData";

export async function GET() {
  try {
    const leads = await listCRMLeadsFromDb();
    const metrics = getCRMMetrics(leads);
    return NextResponse.json({ leads, metrics, total: leads.length });
  } catch (e) {
    const message = e instanceof Error ? e.message : "Failed to load CRM leads";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
