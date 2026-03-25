import { NextResponse } from "next/server";
import { vapiConfiguredForCalls } from "@/lib/vapiAuth";

export async function GET() {
  return NextResponse.json({
    outboundEnabled: vapiConfiguredForCalls(),
  });
}
