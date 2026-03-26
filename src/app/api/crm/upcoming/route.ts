import { NextResponse } from "next/server";
import { CRM_SEED_LEADS, getUpcoming30Days } from "@/lib/crm-seed";

export async function GET() {
  const upcoming = getUpcoming30Days(CRM_SEED_LEADS);
  return NextResponse.json(upcoming);
}
