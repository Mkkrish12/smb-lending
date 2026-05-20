"use client";

import * as React from "react";
import type { AnalyticsData, TimeRange } from "@/lib/analytics-seed";
import { getSeedForRange, fmt$ } from "@/lib/analytics-seed";
import KPICard from "@/components/analytics/KPICard";
import InsightCallout from "@/components/analytics/InsightCallout";
import TimeRangeSelector from "@/components/analytics/TimeRangeSelector";
import AreaRevenueChart from "@/components/analytics/AreaRevenueChart";
import PipelineFunnelChart from "@/components/analytics/PipelineFunnelChart";
import TimeSavedChart from "@/components/analytics/TimeSavedChart";
import CACSavingsChart from "@/components/analytics/CACSavingsChart";
import ConversionFunnel from "@/components/analytics/ConversionFunnel";
import TopWinsTable from "@/components/analytics/TopWinsTable";
import DeclineReasonDonut from "@/components/analytics/DeclineReasonDonut";

function DollarIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>
    </svg>
  );
}
function ClockIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
    </svg>
  );
}
function TargetIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>
    </svg>
  );
}
function TrendingUpIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/>
    </svg>
  );
}

export default function AnalyticsClient({ initial }: { initial: AnalyticsData }) {
  const [range, setRange] = React.useState<TimeRange>("6m");
  const [data, setData] = React.useState<AnalyticsData>(initial);
  const [loading, setLoading] = React.useState(false);

  async function fetchData(r: TimeRange) {
    setLoading(true);
    try {
      const res = await fetch(`/api/analytics?range=${r}`);
      if (res.ok) {
        setData((await res.json()) as AnalyticsData);
      } else {
        setData(getSeedForRange(r));
      }
    } catch {
      setData(getSeedForRange(r));
    } finally {
      setLoading(false);
    }
  }

  function handleRangeChange(r: TimeRange) {
    setRange(r);
    void fetchData(r);
  }

  const { kpis } = data;

  return (
    <div className={loading ? "opacity-60 pointer-events-none transition-opacity duration-200" : "transition-opacity duration-200"}>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div>
          <h1 className="font-display text-4xl font-bold tracking-tight text-[var(--brand-navy)]">
            Recovery Analytics
          </h1>
          <p className="mt-1 text-sm text-[var(--brand-muted)]">
            How the recovery pipeline is performing
          </p>
        </div>
        <TimeRangeSelector value={range} onChange={handleRangeChange} />
      </div>

      {/* Row 1: KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <KPICard
          label="Revenue Recovered"
          value={fmt$(kpis.revenue_recovered)}
          trend={kpis.trends.revenue}
          icon={<DollarIcon />}
          accentColor="#FF6B4A"
          index={0}
        />
        <KPICard
          label="Team Hours Saved"
          value={`${kpis.hours_saved.toLocaleString()} hrs`}
          trend={kpis.trends.hours}
          icon={<ClockIcon />}
          accentColor="#00C896"
          index={1}
        />
        <KPICard
          label="CAC Saved"
          value={fmt$(kpis.cac_saved)}
          trend={kpis.trends.cac}
          icon={<TargetIcon />}
          accentColor="#F5A623"
          index={2}
        />
        <KPICard
          label="Pipeline Opportunity"
          value={fmt$(kpis.pipeline_opportunity)}
          trend={kpis.trends.pipeline}
          icon={<TrendingUpIcon />}
          accentColor="#0F1F3D"
          index={3}
        />
      </div>

      {/* Row 2: Area + Pipeline Funnel */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4 mb-4">
        <div className="lg:col-span-3">
          <AreaRevenueChart data={data.recovery_revenue_by_month} />
        </div>
        <div className="lg:col-span-2">
          <PipelineFunnelChart data={data.pipeline_counts} />
        </div>
      </div>

      {/* Insight 1 */}
      <div className="mb-4">
        <InsightCallout
          icon="📊"
          text={
            <>
              <strong>Low Revenue is your #1 decline reason (37%).</strong> Consider a
              pre-qualification tool that sets revenue expectations before applicants apply.
            </>
          }
          index={4}
        />
      </div>

      {/* Row 3: Time Saved + CAC */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4 mb-4">
        <div className="lg:col-span-3">
          <TimeSavedChart data={data.time_saved_by_month} />
        </div>
        <div className="lg:col-span-2">
          <CACSavingsChart data={data.cac_by_month} />
        </div>
      </div>

      {/* Insight 2 */}
      <div className="mb-4">
        <InsightCallout
          icon="⚡"
          text={
            <>
              <strong>Applicants who engage with Bethany within 24 hrs of decline are 3.2× more likely to re-apply.</strong>{" "}
              Enable auto-trigger on decline webhooks to maximize same-day engagement.
            </>
          }
          index={5}
        />
      </div>

      {/* Row 4: Conversion Funnel */}
      <div className="mb-4">
        <ConversionFunnel data={data.funnel} />
      </div>

      {/* Insight 3 */}
      <div className="mb-4">
        <InsightCallout
          icon="🎯"
          text={
            <>
              <strong>Your 60-day cohort has the highest readiness score growth.</strong>{" "}
              This is your best re-engagement window — consider a dedicated 60-day outreach campaign with Bethany.
            </>
          }
          index={6}
        />
      </div>

      {/* Row 5: Top Wins + Decline Reason */}
      <div className="grid grid-cols-1 lg:grid-cols-11 gap-4 mb-8">
        <div className="lg:col-span-6">
          <TopWinsTable data={data.top_wins} />
        </div>
        <div className="lg:col-span-5">
          <DeclineReasonDonut data={data.decline_reasons} />
        </div>
      </div>
    </div>
  );
}
