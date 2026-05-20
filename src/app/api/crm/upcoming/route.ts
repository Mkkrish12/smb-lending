import { NextResponse } from "next/server";
import { getUpcoming30Days } from "@/lib/crm-seed";
import { listCRMLeadsFromDb } from "@/lib/crmData";

export async function GET() {
  try {
    const leads = await listCRMLeadsFromDb();
    const upcoming = getUpcoming30Days(leads);
    return NextResponse.json(upcoming);
  } catch (e) {
    const message = e instanceof Error ? e.message : "Failed to load upcoming actions";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
