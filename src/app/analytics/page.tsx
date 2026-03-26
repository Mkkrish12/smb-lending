import { getSeedForRange } from "@/lib/analytics-seed";
import { getSupabaseAdmin } from "@/lib/supabaseAdmin";
import AnalyticsClient from "./AnalyticsClient";

export default async function AnalyticsPage() {
  // Try to fetch real data server-side; fall back to seed for instant demo
  let initial = getSeedForRange("6m");
  try {
    const supa = getSupabaseAdmin();
    if (supa) {
      const { data: applicants } = await supa
        .from("declined_applicants")
        .select("id,stage,loan_amount,decline_reason,business_name,created_at")
        .limit(500);
      if (applicants && applicants.length > 0) {
        const { data: events } = await supa
          .from("contact_events")
          .select("id")
          .limit(10000);

        const wonApplicants = applicants.filter((a) => a.stage === "won");
        const pipelineApplicants = applicants.filter((a) =>
          ["nurture_30", "nurture_60", "ready"].includes(a.stage as string)
        );
        initial = {
          ...getSeedForRange("6m"),
          kpis: {
            revenue_recovered: wonApplicants.reduce((s, a) => s + ((a.loan_amount as number) ?? 0), 0),
            hours_saved: Math.round((events?.length ?? 0) * 0.75),
            cac_saved: wonApplicants.length * 850,
            pipeline_opportunity: pipelineApplicants.reduce((s, a) => s + ((a.loan_amount as number) ?? 0), 0),
            trends: getSeedForRange("6m").kpis.trends,
          },
        };
      }
    }
  } catch {
    // Fall back to seed silently
  }

  return <AnalyticsClient initial={initial} />;
}
