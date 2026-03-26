"use client";

import * as React from "react";
import Link from "next/link";
import type { Applicant, ApplicantStage } from "@/lib/types";

const STAGE_LABELS: Record<ApplicantStage, string> = {
  declined: "New",
  nurture_30: "30-Day Nurture",
  nurture_60: "60-Day Nurture",
  ready: "Ready",
  won: "Won",
};

const STAGE_COLORS: Record<ApplicantStage, string> = {
  declined: "bg-[rgba(108,99,255,0.12)] text-[#6c63ff]",
  nurture_30: "bg-[rgba(245,166,35,0.12)] text-[#b07d00]",
  nurture_60: "bg-[rgba(255,107,74,0.12)] text-[var(--brand-coral)]",
  ready: "bg-[rgba(0,200,150,0.12)] text-[#00a87a]",
  won: "bg-[rgba(15,31,61,0.1)] text-[var(--brand-navy)]",
};

function ScorePill({ score }: { score: number }) {
  const color =
    score >= 80
      ? "bg-emerald-50 text-emerald-700"
      : score >= 55
        ? "bg-amber-50 text-amber-700"
        : "bg-red-50 text-red-600";
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-bold ${color}`}>
      {score}%
    </span>
  );
}

const ALL_STAGES: ApplicantStage[] = ["declined", "nurture_30", "nurture_60", "ready", "won"];

function SortIcon({ colKey, sort }: { colKey: string; sort: { key: string; dir: "asc" | "desc" } }) {
  if (sort.key !== colKey)
    return <span className="ml-1 opacity-25 text-[10px]">↕</span>;
  return <span className="ml-1 text-[10px]">{sort.dir === "asc" ? "↑" : "↓"}</span>;
}

export default function ApplicantTable({ applicants }: { applicants: Applicant[] }) {
  const [search, setSearch] = React.useState("");
  const [stageFilter, setStageFilter] = React.useState<ApplicantStage | "all">("all");
  const [sort, setSort] = React.useState<{ key: string; dir: "asc" | "desc" }>({
    key: "daysInPipeline",
    dir: "desc",
  });

  const filtered = React.useMemo(() => {
    let list = applicants;
    if (stageFilter !== "all") list = list.filter((a) => a.stage === stageFilter);
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        (a) =>
          a.business_name.toLowerCase().includes(q) ||
          (a.contact_name ?? "").toLowerCase().includes(q) ||
          (a.contact_email ?? "").toLowerCase().includes(q) ||
          a.decline_reason.toLowerCase().includes(q)
      );
    }
    list = [...list].sort((a, b) => {
      let av: number | string = 0, bv: number | string = 0;
      if (sort.key === "daysInPipeline") { av = a.daysInPipeline; bv = b.daysInPipeline; }
      else if (sort.key === "readiness_score") { av = a.readiness_score; bv = b.readiness_score; }
      else if (sort.key === "monthly_revenue") { av = a.monthly_revenue ?? 0; bv = b.monthly_revenue ?? 0; }
      else if (sort.key === "credit_score") { av = a.credit_score ?? 0; bv = b.credit_score ?? 0; }
      else if (sort.key === "business_name") { av = a.business_name; bv = b.business_name; }
      if (av < bv) return sort.dir === "asc" ? -1 : 1;
      if (av > bv) return sort.dir === "asc" ? 1 : -1;
      return 0;
    });
    return list;
  }, [applicants, search, stageFilter, sort]);

  function toggleSort(key: string) {
    setSort((prev) =>
      prev.key === key
        ? { key, dir: prev.dir === "asc" ? "desc" : "asc" }
        : { key, dir: "asc" }
    );
  }

  const stageCounts = React.useMemo(() => {
    const counts: Record<string, number> = { all: applicants.length };
    for (const a of applicants) counts[a.stage] = (counts[a.stage] ?? 0) + 1;
    return counts;
  }, [applicants]);

  return (
    <div>
      {/* Controls */}
      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center mb-5">
        <div className="relative flex-1 max-w-xs">
          <svg
            className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--brand-muted)]"
            viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
          >
            <circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" />
          </svg>
          <input
            type="text"
            placeholder="Search by name, owner, reason…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full h-10 pl-9 pr-3 rounded-xl border border-[var(--brand-slate)] text-sm bg-white text-[var(--brand-navy)] placeholder:text-[var(--brand-muted)] focus:outline-none focus:ring-2 focus:ring-[rgba(108,99,255,0.25)]"
          />
        </div>

        <div className="flex gap-2 flex-wrap">
          {(["all", ...ALL_STAGES] as const).map((s) => (
            <button
              key={s}
              onClick={() => setStageFilter(s)}
              className={`h-8 px-3 rounded-full text-xs font-semibold transition-colors border ${
                stageFilter === s
                  ? "bg-[var(--brand-navy)] text-[var(--brand-cream)] border-[var(--brand-navy)]"
                  : "bg-white text-[var(--brand-muted)] border-[var(--brand-slate)] hover:border-[var(--brand-navy)]"
              }`}
            >
              {s === "all" ? "All" : STAGE_LABELS[s]}
              {stageCounts[s] != null && (
                <span className="ml-1.5 opacity-60">{stageCounts[s]}</span>
              )}
            </button>
          ))}
        </div>

        <span className="text-xs text-[var(--brand-muted)] ml-auto">
          {filtered.length} lead{filtered.length !== 1 ? "s" : ""}
        </span>
      </div>

      {/* Table */}
      <div className="rounded-2xl border border-[var(--brand-slate)] bg-white/90 overflow-hidden shadow-[0_2px_12px_rgba(15,31,61,0.06)]">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[var(--brand-slate)] bg-[rgba(232,228,221,0.35)]">
                <th
                  className="text-left px-4 py-3 text-xs font-semibold text-[var(--brand-muted)] uppercase tracking-wide cursor-pointer hover:text-[var(--brand-navy)] whitespace-nowrap"
                  onClick={() => toggleSort("business_name")}
                >
                  Business <SortIcon colKey="business_name" sort={sort} />
                </th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-[var(--brand-muted)] uppercase tracking-wide whitespace-nowrap hidden sm:table-cell">
                  Owner
                </th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-[var(--brand-muted)] uppercase tracking-wide whitespace-nowrap">
                  Stage
                </th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-[var(--brand-muted)] uppercase tracking-wide whitespace-nowrap hidden md:table-cell">
                  Decline Reason
                </th>
                <th
                  className="text-right px-4 py-3 text-xs font-semibold text-[var(--brand-muted)] uppercase tracking-wide cursor-pointer hover:text-[var(--brand-navy)] whitespace-nowrap hidden lg:table-cell"
                  onClick={() => toggleSort("monthly_revenue")}
                >
                  Revenue <SortIcon colKey="monthly_revenue" sort={sort} />
                </th>
                <th
                  className="text-right px-4 py-3 text-xs font-semibold text-[var(--brand-muted)] uppercase tracking-wide cursor-pointer hover:text-[var(--brand-navy)] whitespace-nowrap hidden lg:table-cell"
                  onClick={() => toggleSort("credit_score")}
                >
                  Credit <SortIcon colKey="credit_score" sort={sort} />
                </th>
                <th
                  className="text-right px-4 py-3 text-xs font-semibold text-[var(--brand-muted)] uppercase tracking-wide cursor-pointer hover:text-[var(--brand-navy)] whitespace-nowrap"
                  onClick={() => toggleSort("readiness_score")}
                >
                  Readiness <SortIcon colKey="readiness_score" sort={sort} />
                </th>
                <th
                  className="text-right px-4 py-3 text-xs font-semibold text-[var(--brand-muted)] uppercase tracking-wide cursor-pointer hover:text-[var(--brand-navy)] whitespace-nowrap hidden md:table-cell"
                  onClick={() => toggleSort("daysInPipeline")}
                >
                  Days <SortIcon colKey="daysInPipeline" sort={sort} />
                </th>
                <th className="px-4 py-3 whitespace-nowrap" />
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--brand-slate)]">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={9} className="px-4 py-12 text-center text-sm text-[var(--brand-muted)]">
                    No leads match your search.
                  </td>
                </tr>
              ) : (
                filtered.map((a) => (
                  <tr
                    key={a.id}
                    className="hover:bg-[rgba(108,99,255,0.03)] transition-colors group"
                  >
                    <td className="px-4 py-3 font-semibold text-[var(--brand-navy)] whitespace-nowrap">
                      {a.business_name}
                    </td>
                    <td className="px-4 py-3 text-[var(--brand-muted)] whitespace-nowrap hidden sm:table-cell">
                      {a.contact_name ?? <span className="opacity-40">—</span>}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold ${STAGE_COLORS[a.stage]}`}>
                        {STAGE_LABELS[a.stage]}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-[var(--brand-muted)] whitespace-nowrap hidden md:table-cell">
                      {a.decline_reason}
                    </td>
                    <td className="px-4 py-3 text-right text-[var(--brand-navy)] whitespace-nowrap hidden lg:table-cell">
                      {a.monthly_revenue != null
                        ? `$${a.monthly_revenue.toLocaleString()}`
                        : <span className="opacity-40">—</span>}
                    </td>
                    <td className="px-4 py-3 text-right text-[var(--brand-navy)] whitespace-nowrap hidden lg:table-cell">
                      {a.credit_score ?? <span className="opacity-40">—</span>}
                    </td>
                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      <ScorePill score={a.readiness_score} />
                    </td>
                    <td className="px-4 py-3 text-right text-[var(--brand-muted)] whitespace-nowrap hidden md:table-cell">
                      {a.daysInPipeline}d
                    </td>
                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      <Link
                        href={`/applicants/${a.id}`}
                        className="inline-flex items-center gap-1 h-8 px-3 rounded-lg border border-[var(--brand-slate)] text-xs font-semibold text-[var(--brand-navy)] hover:bg-[rgba(108,99,255,0.07)] transition-colors opacity-0 group-hover:opacity-100"
                      >
                        View →
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
