export type TimeRange = "30d" | "3m" | "6m" | "all";

export type KPIData = {
  revenue_recovered: number;
  hours_saved: number;
  cac_saved: number;
  pipeline_opportunity: number;
  trends: { revenue: number; hours: number; cac: number; pipeline: number };
};

export type MonthlyRevenue = { month: string; recovered: number; pipeline: number };
export type PipelineCount = { stage: string; count: number; color: string };
export type TimeSavedRow = { month: string; hours: number; messages: number };
export type CACRow = { month: string; saved: number; cumulative: number };
export type FunnelRow = { stage: string; count: number; pct: number; color: string };
export type TopWin = { business_name: string; decline_reason: string; days_to_recovery: number; loan_amount: number };
export type DeclineReason = { reason: string; count: number; color: string };

export type AnalyticsData = {
  kpis: KPIData;
  recovery_revenue_by_month: MonthlyRevenue[];
  pipeline_counts: PipelineCount[];
  time_saved_by_month: TimeSavedRow[];
  cac_by_month: CACRow[];
  funnel: FunnelRow[];
  top_wins: TopWin[];
  decline_reasons: DeclineReason[];
};

const PIPELINE_COLORS = {
  declined: "#6C63FF",
  nurture_30: "#F5A623",
  nurture_60: "#FF6B4A",
  ready: "#00C896",
  won: "#0F1F3D",
};

export const SEED_6M: AnalyticsData = {
  kpis: {
    revenue_recovered: 284000,
    hours_saved: 1240,
    cac_saved: 43800,
    pipeline_opportunity: 620000,
    trends: { revenue: 18, hours: 24, cac: 9, pipeline: 31 },
  },
  recovery_revenue_by_month: [
    { month: "Oct", recovered: 18000, pipeline: 45000 },
    { month: "Nov", recovered: 34000, pipeline: 78000 },
    { month: "Dec", recovered: 41000, pipeline: 95000 },
    { month: "Jan", recovered: 67000, pipeline: 142000 },
    { month: "Feb", recovered: 98000, pipeline: 198000 },
    { month: "Mar", recovered: 284000, pipeline: 620000 },
  ],
  pipeline_counts: [
    { stage: "Just Declined",   count: 24, color: PIPELINE_COLORS.declined },
    { stage: "30-Day Nurture",  count: 18, color: PIPELINE_COLORS.nurture_30 },
    { stage: "60-Day Check-in", count: 11, color: PIPELINE_COLORS.nurture_60 },
    { stage: "Ready to Apply",  count: 7,  color: PIPELINE_COLORS.ready },
    { stage: "Re-funded",       count: 14, color: PIPELINE_COLORS.won },
  ],
  time_saved_by_month: [
    { month: "Oct", hours: 68,  messages: 91 },
    { month: "Nov", hours: 112, messages: 149 },
    { month: "Dec", hours: 134, messages: 179 },
    { month: "Jan", hours: 189, messages: 252 },
    { month: "Feb", hours: 234, messages: 312 },
    { month: "Mar", hours: 312, messages: 416 },
  ],
  cac_by_month: [
    { month: "Oct", saved: 5100,  cumulative: 5100 },
    { month: "Nov", saved: 7650,  cumulative: 12750 },
    { month: "Dec", saved: 5950,  cumulative: 18700 },
    { month: "Jan", saved: 9350,  cumulative: 28050 },
    { month: "Feb", saved: 8500,  cumulative: 36550 },
    { month: "Mar", saved: 7650,  cumulative: 43800 },
  ],
  funnel: [
    { stage: "Declined",         count: 15, pct: 100, color: "#E8E4DD" },
    { stage: "Entered Pipeline", count: 13, pct: 87,  color: "#6C63FF" },
    { stage: "30-Day Reached",   count: 9,  pct: 60,  color: "#F5A623" },
    { stage: "60-Day Reached",   count: 6,  pct: 40,  color: "#FF6B4A" },
    { stage: "Ready to Apply",   count: 3,  pct: 20,  color: "#00C896" },
    { stage: "Re-funded",        count: 1,  pct: 6.7, color: "#0F1F3D" },
  ],
  top_wins: [
    { business_name: "Metro Auto Repair",    decline_reason: "Insufficient Revenue",   days_to_recovery: 67,  loan_amount: 85000 },
    { business_name: "Sunrise Bakery LLC",   decline_reason: "Low Credit Score",        days_to_recovery: 91,  loan_amount: 62000 },
    { business_name: "Coastal Cleaning Co.", decline_reason: "Time in Business",        days_to_recovery: 44,  loan_amount: 48500 },
    { business_name: "Downtown Deli Inc.",   decline_reason: "Insufficient Revenue",    days_to_recovery: 78,  loan_amount: 41000 },
    { business_name: "Skyline Fitness",      decline_reason: "High Existing Debt",      days_to_recovery: 112, loan_amount: 38000 },
  ],
  decline_reasons: [
    { reason: "Low Revenue",         count: 312, color: "#FF6B4A" },
    { reason: "Credit Score",        count: 198, color: "#6C63FF" },
    { reason: "Time in Business",    count: 167, color: "#F5A623" },
    { reason: "High Existing Debt",  count: 89,  color: "#0F1F3D" },
    { reason: "Incomplete Docs",     count: 43,  color: "#00C896" },
    { reason: "Other",               count: 38,  color: "#E8E4DD" },
  ],
};

export const SEED_3M: AnalyticsData = {
  kpis: {
    revenue_recovered: 165000,
    hours_saved: 735,
    cac_saved: 25500,
    pipeline_opportunity: 420000,
    trends: { revenue: 12, hours: 18, cac: 7, pipeline: 22 },
  },
  recovery_revenue_by_month: [
    { month: "Jan", recovered: 41000, pipeline: 95000 },
    { month: "Feb", recovered: 67000, pipeline: 142000 },
    { month: "Mar", recovered: 98000, pipeline: 198000 },
  ],
  pipeline_counts: SEED_6M.pipeline_counts,
  time_saved_by_month: [
    { month: "Jan", hours: 134, messages: 179 },
    { month: "Feb", hours: 189, messages: 252 },
    { month: "Mar", hours: 234, messages: 312 },
  ],
  cac_by_month: [
    { month: "Jan", saved: 5950,  cumulative: 5950 },
    { month: "Feb", saved: 9350,  cumulative: 15300 },
    { month: "Mar", saved: 8500,  cumulative: 23800 },
  ],
  funnel: SEED_6M.funnel,
  top_wins: SEED_6M.top_wins,
  decline_reasons: SEED_6M.decline_reasons,
};

export const SEED_30D: AnalyticsData = {
  kpis: {
    revenue_recovered: 98000,
    hours_saved: 312,
    cac_saved: 8500,
    pipeline_opportunity: 198000,
    trends: { revenue: 8, hours: 14, cac: -2, pipeline: 11 },
  },
  recovery_revenue_by_month: [
    { month: "Week 1", recovered: 18000, pipeline: 48000 },
    { month: "Week 2", recovered: 31000, pipeline: 72000 },
    { month: "Week 3", recovered: 54000, pipeline: 145000 },
    { month: "Week 4", recovered: 98000, pipeline: 198000 },
  ],
  pipeline_counts: SEED_6M.pipeline_counts,
  time_saved_by_month: [
    { month: "Week 1", hours: 62,  messages: 83 },
    { month: "Week 2", hours: 98,  messages: 131 },
    { month: "Week 3", hours: 156, messages: 208 },
    { month: "Week 4", hours: 312, messages: 416 },
  ],
  cac_by_month: [
    { month: "Week 1", saved: 1700, cumulative: 1700 },
    { month: "Week 2", saved: 2550, cumulative: 4250 },
    { month: "Week 3", saved: 3400, cumulative: 7650 },
    { month: "Week 4", saved: 8500, cumulative: 16150 },
  ],
  funnel: SEED_6M.funnel,
  top_wins: SEED_6M.top_wins,
  decline_reasons: SEED_6M.decline_reasons,
};

export const SEED_ALL: AnalyticsData = {
  kpis: {
    revenue_recovered: 512000,
    hours_saved: 2180,
    cac_saved: 71400,
    pipeline_opportunity: 890000,
    trends: { revenue: 35, hours: 42, cac: 18, pipeline: 55 },
  },
  recovery_revenue_by_month: [
    { month: "Jul", recovered: 8000,  pipeline: 22000 },
    { month: "Aug", recovered: 14000, pipeline: 35000 },
    { month: "Sep", recovered: 11000, pipeline: 29000 },
    { month: "Oct", recovered: 18000, pipeline: 45000 },
    { month: "Nov", recovered: 34000, pipeline: 78000 },
    { month: "Dec", recovered: 41000, pipeline: 95000 },
    { month: "Jan", recovered: 67000, pipeline: 142000 },
    { month: "Feb", recovered: 98000, pipeline: 198000 },
    { month: "Mar", recovered: 284000, pipeline: 620000 },
  ],
  pipeline_counts: SEED_6M.pipeline_counts,
  time_saved_by_month: [
    { month: "Jul", hours: 22,  messages: 29 },
    { month: "Aug", hours: 38,  messages: 51 },
    { month: "Sep", hours: 47,  messages: 63 },
    { month: "Oct", hours: 68,  messages: 91 },
    { month: "Nov", hours: 112, messages: 149 },
    { month: "Dec", hours: 134, messages: 179 },
    { month: "Jan", hours: 189, messages: 252 },
    { month: "Feb", hours: 234, messages: 312 },
    { month: "Mar", hours: 312, messages: 416 },
  ],
  cac_by_month: [
    { month: "Jul", saved: 1700,  cumulative: 1700 },
    { month: "Aug", saved: 2550,  cumulative: 4250 },
    { month: "Sep", saved: 2125,  cumulative: 6375 },
    { month: "Oct", saved: 5100,  cumulative: 11475 },
    { month: "Nov", saved: 7650,  cumulative: 19125 },
    { month: "Dec", saved: 5950,  cumulative: 25075 },
    { month: "Jan", saved: 9350,  cumulative: 34425 },
    { month: "Feb", saved: 8500,  cumulative: 42925 },
    { month: "Mar", saved: 7650,  cumulative: 50575 },
  ],
  funnel: SEED_6M.funnel,
  top_wins: SEED_6M.top_wins,
  decline_reasons: SEED_6M.decline_reasons,
};

export function getSeedForRange(range: TimeRange): AnalyticsData {
  if (range === "30d") return SEED_30D;
  if (range === "3m")  return SEED_3M;
  if (range === "all") return SEED_ALL;
  return SEED_6M;
}

export function fmt$(n: number) {
  if (n >= 1000000) return `$${(n / 1000000).toFixed(1)}M`;
  if (n >= 1000)    return `$${(n / 1000).toFixed(0)}k`;
  return `$${n}`;
}
