import { NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabaseAdmin";
import { getSeedForRange, type AnalyticsData, type TimeRange } from "@/lib/analytics-seed";

const STAGE_LABELS: Record<string, string> = {
  declined: "Just Declined",
  nurture_30: "30-Day Nurture",
  nurture_60: "60-Day Check-in",
  ready: "Ready to Apply",
  won: "Re-funded",
};

const STAGE_COLORS: Record<string, string> = {
  declined: "#6C63FF",
  nurture_30: "#F5A623",
  nurture_60: "#FF6B4A",
  ready: "#00C896",
  won: "#0F1F3D",
};

const REASON_COLORS: Record<string, string> = {
  "Insufficient Revenue": "#FF6B4A",
  "Low Credit Score": "#6C63FF",
  "Time in Business": "#F5A623",
  "High Existing Debt": "#0F1F3D",
  "Incomplete Documentation": "#00C896",
};

export async function GET(req: Request) {
  const url = new URL(req.url);
  const range = (url.searchParams.get("range") ?? "6m") as TimeRange;

  const supa = getSupabaseAdmin();
  if (!supa) {
    return NextResponse.json(getSeedForRange(range));
  }

  try {
    const { data: applicants, error } = await supa
      .from("declined_applicants")
      .select("id,stage,monthly_revenue,loan_amount,decline_reason,readiness_score,created_at,business_name");

    if (error || !applicants || applicants.length === 0) {
      return NextResponse.json(getSeedForRange(range));
    }

    const { data: events } = await supa
      .from("contact_events")
      .select("applicant_id,event_type,created_at");

    // --- KPIs ---
    const wonApplicants = applicants.filter((a) => a.stage === "won");
    const pipelineApplicants = applicants.filter((a) =>
      ["nurture_30", "nurture_60", "ready"].includes(a.stage)
    );

    const revenue_recovered = wonApplicants.reduce(
      (s, a) => s + (a.loan_amount ?? 0), 0
    );
    const pipeline_opportunity = pipelineApplicants.reduce(
      (s, a) => s + (a.loan_amount ?? 0), 0
    );
    const cac_saved = wonApplicants.length * 850;
    const hours_saved = Math.round((events?.length ?? 0) * 0.75);

    // --- Pipeline counts ---
    const stageCounts = new Map<string, number>();
    for (const a of applicants) {
      stageCounts.set(a.stage, (stageCounts.get(a.stage) ?? 0) + 1);
    }
    const pipeline_counts = Object.keys(STAGE_LABELS).map((s) => ({
      stage: STAGE_LABELS[s],
      count: stageCounts.get(s) ?? 0,
      color: STAGE_COLORS[s],
    }));

    // --- Decline reason breakdown ---
    const reasonCounts = new Map<string, number>();
    for (const a of applicants) {
      const r = a.decline_reason ?? "Other";
      reasonCounts.set(r, (reasonCounts.get(r) ?? 0) + 1);
    }
    const decline_reasons = Array.from(reasonCounts.entries()).map(([reason, count]) => ({
      reason,
      count,
      color: REASON_COLORS[reason] ?? "#E8E4DD",
    }));

    // --- Top wins ---
    const top_wins = wonApplicants
      .sort((a, b) => (b.loan_amount ?? 0) - (a.loan_amount ?? 0))
      .slice(0, 5)
      .map((a) => {
        const created = new Date(a.created_at as string);
        const days = Math.round((Date.now() - created.getTime()) / 86400000);
        return {
          business_name: a.business_name as string,
          decline_reason: a.decline_reason as string,
          days_to_recovery: days,
          loan_amount: a.loan_amount ?? 0,
        };
      });

    // For time series data, fall back to seed (requires historical data we won't have)
    const seed = getSeedForRange(range);
    const result: AnalyticsData = {
      kpis: {
        revenue_recovered,
        hours_saved,
        cac_saved,
        pipeline_opportunity,
        trends: seed.kpis.trends,
      },
      recovery_revenue_by_month: seed.recovery_revenue_by_month,
      pipeline_counts: pipeline_counts.filter((p) => p.count > 0).length > 0
        ? pipeline_counts
        : seed.pipeline_counts,
      time_saved_by_month: seed.time_saved_by_month,
      cac_by_month: seed.cac_by_month,
      funnel: seed.funnel,
      top_wins: top_wins.length > 0 ? top_wins : seed.top_wins,
      decline_reasons: decline_reasons.length > 0 ? decline_reasons : seed.decline_reasons,
    };

    return NextResponse.json(result);
  } catch {
    return NextResponse.json(getSeedForRange(range));
  }
}
