"use client";

import * as React from "react";
import type { CRMLead, UpcomingAction } from "@/lib/crm-seed";
import { getCRMMetrics, getUpcoming30Days } from "@/lib/crm-seed";
import CSMetricsBar from "@/components/crm/CSMetricsBar";
import FilterBar, { type CRMFilters } from "@/components/crm/FilterBar";
import LeadTable from "@/components/crm/LeadTable";
import LeadDrawer from "@/components/crm/LeadDrawer";
import UpcomingTimeline from "@/components/crm/UpcomingTimeline";

type Props = {
  leads: CRMLead[];
};

export default function CRMClient({ leads }: Props) {
  const [filters, setFilters] = React.useState<CRMFilters>({
    search: "", stage: "All", likelihood: "All", lastContact: "Any", assignedTo: "All",
  });
  const [activeLead, setActiveLead] = React.useState<CRMLead | null>(null);

  const metrics = React.useMemo(() => getCRMMetrics(leads), [leads]);
  const upcoming = React.useMemo(() => getUpcoming30Days(leads), [leads]);

  const { thisWeek, nextWeek, later } = upcoming as {
    thisWeek: UpcomingAction[];
    nextWeek: UpcomingAction[];
    later: UpcomingAction[];
  };

  return (
    <>
      {/* Inline CSS for drawer animation and urgency pulse */}
      <style>{`
        @keyframes drawerSlide {
          from { transform: translateX(100%); opacity: 0; }
          to   { transform: translateX(0);   opacity: 1; }
        }
        @keyframes urgentPulse {
          0%, 100% { box-shadow: 0 0 0 0 rgba(255,107,74,0.28); }
          50%       { box-shadow: 0 0 0 7px rgba(255,107,74,0); }
        }
      `}</style>

      <div className="flex items-start justify-between gap-4 mb-6">
        <div>
          <h1 className="font-display text-4xl font-bold tracking-tight text-[var(--brand-navy)]">
            Customer Success CRM
          </h1>
          <p className="mt-1 text-sm text-[var(--brand-muted)]">
            Every lead, every conversation, every next step — in one place.
          </p>
        </div>
        <button
          type="button"
          onClick={() => window.open("/simulation", "_blank")}
          className="shrink-0 inline-flex items-center gap-2 h-10 px-4 rounded-xl bg-[var(--brand-coral)] text-white text-sm font-semibold hover:brightness-95 transition-[filter]"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
            <path d="M12 5v14M5 12h14" />
          </svg>
          Add Lead
        </button>
      </div>

      {/* Metrics */}
      <CSMetricsBar {...metrics} />

      {/* Main layout: table (+ optional drawer) */}
      <div className={`flex gap-4 transition-all duration-300 ${activeLead ? "items-stretch" : ""}`}>

        {/* Table side */}
        <div className={`transition-all duration-300 min-w-0 ${activeLead ? "w-[42%] shrink-0" : "w-full"}`}>
          <FilterBar filters={filters} onChange={setFilters} />
          <LeadTable leads={leads} filters={filters} onOpen={(lead) => setActiveLead(lead)} />
          {!activeLead && (
            <UpcomingTimeline thisWeek={thisWeek} nextWeek={nextWeek} later={later} />
          )}
        </div>

        {/* Drawer side */}
        {activeLead && (
          <div className="flex-1 min-w-0 min-h-[600px] rounded-2xl overflow-hidden border border-[var(--brand-slate)] shadow-[0_4px_24px_rgba(15,31,61,0.08)]">
            <LeadDrawer
              lead={activeLead}
              onClose={() => setActiveLead(null)}
            />
          </div>
        )}
      </div>

      {/* Click-outside to close drawer */}
      {activeLead && (
        <div
          className="fixed inset-0 z-0"
          onClick={() => setActiveLead(null)}
          aria-hidden="true"
        />
      )}
    </>
  );
}
