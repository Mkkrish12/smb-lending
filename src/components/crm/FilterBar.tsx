"use client";

import * as React from "react";
import { CS_REPS } from "@/lib/crm-seed";

export type CRMFilters = {
  search: string;
  stage: string;
  likelihood: string;
  lastContact: string;
  assignedTo: string;
};

type Props = {
  filters: CRMFilters;
  onChange: (f: CRMFilters) => void;
};

const STAGES = ["All", "Just Declined", "30-Day Nurture", "60-Day Check-in", "Ready to Apply", "Won"];
const LIKELIHOODS = ["All", "High (>80%)", "Medium (50–80%)", "Low (<50%)"];
const LAST_CONTACTS = ["Any", "Today", "This week", "Overdue (>14 days)"];

export default function FilterBar({ filters, onChange }: Props) {
  const set = (k: keyof CRMFilters) => (v: string) =>
    onChange({ ...filters, [k]: v });

  const activePills: { key: keyof CRMFilters; label: string }[] = [];
  if (filters.stage && filters.stage !== "All")
    activePills.push({ key: "stage", label: `Stage: ${filters.stage}` });
  if (filters.likelihood && filters.likelihood !== "All")
    activePills.push({ key: "likelihood", label: `Likelihood: ${filters.likelihood}` });
  if (filters.lastContact && filters.lastContact !== "Any")
    activePills.push({ key: "lastContact", label: `Contact: ${filters.lastContact}` });
  if (filters.assignedTo && filters.assignedTo !== "All")
    activePills.push({ key: "assignedTo", label: `Owner: ${filters.assignedTo}` });

  function clear() {
    onChange({ search: filters.search, stage: "All", likelihood: "All", lastContact: "Any", assignedTo: "All" });
  }

  return (
    <div className="mb-4">
      <div className="flex flex-wrap gap-2 items-center">
        {/* Search */}
        <div className="relative flex-1 min-w-[200px]">
          <svg className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--brand-muted)]"
            viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" />
          </svg>
          <input
            type="text"
            placeholder="Search businesses, contacts…"
            value={filters.search}
            onChange={(e) => set("search")(e.target.value)}
            className="w-full h-10 pl-9 pr-3 rounded-xl border border-[var(--brand-slate)] text-sm bg-white text-[var(--brand-navy)] placeholder:text-[var(--brand-muted)] focus:outline-none focus:ring-2 focus:ring-[rgba(108,99,255,0.2)]"
          />
        </div>

        {/* Stage */}
        <Select value={filters.stage || "All"} onChange={set("stage")} options={STAGES} label="Stage" />
        <Select value={filters.likelihood || "All"} onChange={set("likelihood")} options={LIKELIHOODS} label="Likelihood" />
        <Select value={filters.lastContact || "Any"} onChange={set("lastContact")} options={LAST_CONTACTS} label="Last Contact" />
        <Select value={filters.assignedTo || "All"} onChange={set("assignedTo")} options={["All", ...CS_REPS]} label="Assigned To" />

        {activePills.length > 0 && (
          <button onClick={clear} className="text-xs font-semibold text-[var(--brand-muted)] hover:text-[var(--brand-navy)] transition-colors">
            Clear all
          </button>
        )}
      </div>

      {/* Active filter pills */}
      {activePills.length > 0 && (
        <div className="mt-2 flex gap-2 flex-wrap">
          {activePills.map((p) => (
            <span
              key={p.key}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold text-white"
              style={{ backgroundColor: "var(--brand-coral)" }}
            >
              {p.label}
              <button
                type="button"
                onClick={() => {
                  const reset: Record<string, string> = {
                    stage: "All", likelihood: "All", lastContact: "Any", assignedTo: "All"
                  };
                  onChange({ ...filters, [p.key]: reset[p.key] });
                }}
                className="ml-0.5 opacity-80 hover:opacity-100"
              >
                ×
              </button>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

function Select({ value, onChange, options, label }: {
  value: string; onChange: (v: string) => void; options: string[]; label: string;
}) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="h-10 px-3 rounded-xl border border-[var(--brand-slate)] bg-white text-sm text-[var(--brand-navy)] focus:outline-none focus:ring-2 focus:ring-[rgba(108,99,255,0.2)] cursor-pointer"
      aria-label={label}
    >
      {options.map((o) => <option key={o} value={o}>{o}</option>)}
    </select>
  );
}
