"use client";

import * as React from "react";
import type { CRMLead } from "@/lib/crm-seed";
import type { CRMFilters } from "./FilterBar";
import LeadRow from "./LeadRow";
import { toast } from "sonner";

const PAGE_SIZE = 15;

type SortKey = "business_name" | "stage" | "last_contact_at" | "next_contact_at" | "likelihood_score" | "loan_amount";

const STAGE_ORDER: Record<CRMLead["stage"], number> = {
  declined: 0, nurture_30: 1, nurture_60: 2, ready: 3, won: 4,
};

const STAGE_FILTER_MAP: Record<string, CRMLead["stage"]> = {
  "Just Declined":    "declined",
  "30-Day Nurture":   "nurture_30",
  "60-Day Check-in":  "nurture_60",
  "Ready to Apply":   "ready",
  "Won":              "won",
};

function applyFilters(leads: CRMLead[], filters: CRMFilters): CRMLead[] {
  let list = leads;
  if (filters.search) {
    const q = filters.search.toLowerCase();
    list = list.filter(
      (l) =>
        l.business_name.toLowerCase().includes(q) ||
        l.contact_name.toLowerCase().includes(q) ||
        l.industry.toLowerCase().includes(q)
    );
  }
  if (filters.stage && filters.stage !== "All") {
    const mapped = STAGE_FILTER_MAP[filters.stage];
    if (mapped) list = list.filter((l) => l.stage === mapped);
  }
  if (filters.likelihood && filters.likelihood !== "All") {
    if (filters.likelihood.startsWith("High")) list = list.filter((l) => l.likelihood_score > 80);
    else if (filters.likelihood.startsWith("Medium")) list = list.filter((l) => l.likelihood_score >= 50 && l.likelihood_score <= 80);
    else list = list.filter((l) => l.likelihood_score < 50);
  }
  if (filters.lastContact && filters.lastContact !== "Any") {
    const now = Date.now();
    list = list.filter((l) => {
      const diff = (now - new Date(l.last_contact_at).getTime()) / 86400000;
      if (filters.lastContact === "Today") return diff < 1;
      if (filters.lastContact === "This week") return diff < 7;
      if (filters.lastContact.startsWith("Overdue")) return diff > 14;
      return true;
    });
  }
  if (filters.assignedTo && filters.assignedTo !== "All") {
    list = list.filter((l) => l.assigned_to === filters.assignedTo);
  }
  return list;
}

function applySort(leads: CRMLead[], key: SortKey, dir: "asc" | "desc"): CRMLead[] {
  return [...leads].sort((a, b) => {
    let av: string | number, bv: string | number;
    if (key === "business_name") { av = a.business_name; bv = b.business_name; }
    else if (key === "stage") { av = STAGE_ORDER[a.stage]; bv = STAGE_ORDER[b.stage]; }
    else if (key === "last_contact_at") { av = a.last_contact_at; bv = b.last_contact_at; }
    else if (key === "next_contact_at") { av = a.next_contact_at; bv = b.next_contact_at; }
    else if (key === "likelihood_score") { av = a.likelihood_score; bv = b.likelihood_score; }
    else { av = a.loan_amount; bv = b.loan_amount; }
    if (av < bv) return dir === "asc" ? -1 : 1;
    if (av > bv) return dir === "asc" ? 1 : -1;
    return 0;
  });
}

function SortTh({ label, colKey, sort, onSort, className }: {
  label: string; colKey: SortKey;
  sort: { key: SortKey; dir: "asc" | "desc" };
  onSort: (k: SortKey) => void;
  className?: string;
}) {
  const active = sort.key === colKey;
  return (
    <th
      className={`text-left pb-2 text-[10px] font-semibold text-[var(--brand-muted)] uppercase tracking-wide cursor-pointer select-none hover:text-[var(--brand-navy)] transition-colors ${className ?? ""}`}
      onClick={() => onSort(colKey)}
    >
      {label} <span className="opacity-50">{active ? (sort.dir === "asc" ? "↑" : "↓") : "↕"}</span>
    </th>
  );
}

type Props = {
  leads: CRMLead[];
  filters: CRMFilters;
  onOpen: (lead: CRMLead) => void;
};

export default function LeadTable({ leads, filters, onOpen }: Props) {
  const [sort, setSort] = React.useState<{ key: SortKey; dir: "asc" | "desc" }>({ key: "next_contact_at", dir: "asc" });
  const [selected, setSelected] = React.useState<Set<string>>(new Set());
  const [page, setPage] = React.useState(0);

  const filtered = React.useMemo(() => applyFilters(leads, filters), [leads, filters]);
  const sorted = React.useMemo(() => applySort(filtered, sort.key, sort.dir), [filtered, sort]);
  const pageLeads = sorted.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);
  const totalPages = Math.ceil(sorted.length / PAGE_SIZE);

  function toggleSort(k: SortKey) {
    setSort((prev) => prev.key === k ? { key: k, dir: prev.dir === "asc" ? "desc" : "asc" } : { key: k, dir: "asc" });
    setPage(0);
  }

  function toggleSelect(id: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) { next.delete(id); } else { next.add(id); }
      return next;
    });
  }

  function toggleAll() {
    setSelected((prev) =>
      prev.size === pageLeads.length ? new Set() : new Set(pageLeads.map((l) => l.id))
    );
  }

  return (
    <div>
      {/* Bulk action bar */}
      {selected.size > 0 && (
        <div className="mb-2 flex items-center gap-3 px-4 py-2 rounded-xl text-sm font-semibold text-white"
          style={{ backgroundColor: "var(--brand-coral)" }}>
          <span>{selected.size} selected</span>
          <button onClick={() => { toast.success("Bethany message queued for selected leads."); setSelected(new Set()); }}
            className="hover:opacity-80 underline">Send Bethany Message</button>
          <button onClick={() => { toast.success("CSV exported."); }}
            className="hover:opacity-80 underline">Export CSV</button>
          <button onClick={() => setSelected(new Set())} className="ml-auto opacity-80 hover:opacity-100">✕ Clear</button>
        </div>
      )}

      <div className="rounded-2xl border border-[var(--brand-slate)] bg-white/90 overflow-hidden shadow-[0_2px_12px_rgba(15,31,61,0.06)]">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[var(--brand-slate)] bg-[rgba(232,228,221,0.3)]">
                <th className="pl-4 py-3 w-8">
                  <input type="checkbox" checked={selected.size === pageLeads.length && pageLeads.length > 0}
                    onChange={toggleAll}
                    className="h-4 w-4 rounded border-[var(--brand-slate)] accent-[var(--brand-coral)]" />
                </th>
                <SortTh label="Business" colKey="business_name" sort={sort} onSort={toggleSort} />
                <SortTh label="Stage"    colKey="stage"          sort={sort} onSort={toggleSort} />
                <SortTh label="Last Contact" colKey="last_contact_at" sort={sort} onSort={toggleSort} className="hidden md:table-cell" />
                <SortTh label="Next Action" colKey="next_contact_at" sort={sort} onSort={toggleSort} className="hidden lg:table-cell" />
                <SortTh label="Likelihood" colKey="likelihood_score" sort={sort} onSort={toggleSort} className="hidden sm:table-cell" />
                <th className="text-left pb-2 text-[10px] font-semibold text-[var(--brand-muted)] uppercase tracking-wide hidden xl:table-cell">Owner</th>
                <SortTh label="Loan" colKey="loan_amount" sort={sort} onSort={toggleSort} className="hidden sm:table-cell" />
                <th className="pb-2" />
              </tr>
            </thead>
            <tbody>
              {pageLeads.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-16 text-center">
                    <div className="text-[var(--brand-muted)] text-sm">No leads match these filters.</div>
                  </td>
                </tr>
              ) : (
                pageLeads.map((lead, i) => (
                  <LeadRow
                    key={lead.id}
                    lead={lead}
                    selected={selected.has(lead.id)}
                    onSelect={toggleSelect}
                    onOpen={onOpen}
                    index={i}
                  />
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-[var(--brand-slate)] text-xs text-[var(--brand-muted)]">
            <span>{sorted.length} leads</span>
            <div className="flex gap-1">
              {Array.from({ length: totalPages }, (_, i) => (
                <button
                  key={i}
                  onClick={() => setPage(i)}
                  className="h-7 w-7 rounded-lg text-xs font-semibold transition-colors"
                  style={page === i
                    ? { backgroundColor: "var(--brand-navy)", color: "#fff" }
                    : { backgroundColor: "transparent", color: "var(--brand-muted)" }
                  }
                >
                  {i + 1}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
