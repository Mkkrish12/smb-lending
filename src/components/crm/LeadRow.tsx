"use client";

import * as React from "react";
import type { CRMLead } from "@/lib/crm-seed";
import { LikelihoodBar } from "./LikelihoodScore";

const STAGE_MAP: Record<CRMLead["stage"], { label: string; color: string; rgb: string }> = {
  declined:   { label: "New",          color: "#6C63FF", rgb: "108,99,255" },
  nurture_30: { label: "30-Day",       color: "#F5A623", rgb: "245,166,35" },
  nurture_60: { label: "60-Day",       color: "#FF6B4A", rgb: "255,107,74" },
  ready:      { label: "Ready",        color: "#00C896", rgb: "0,200,150" },
  won:        { label: "Won",          color: "#0F1F3D", rgb: "15,31,61" },
};

function hashToHue(s: string) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 360;
  return h;
}

function initials(name: string) {
  return name.split(" ").map((p) => p[0]).join("").slice(0, 2).toUpperCase();
}

function relativeTime(iso: string): { text: string; overdue: boolean } {
  const diff = Math.round((Date.now() - new Date(iso).getTime()) / 86400000);
  if (diff === 0) return { text: "Today", overdue: false };
  if (diff === 1) return { text: "Yesterday", overdue: diff > 14 };
  if (diff < 7)   return { text: `${diff} days ago`, overdue: diff > 14 };
  if (diff < 14)  return { text: "1 week ago", overdue: false };
  if (diff < 21)  return { text: "2 weeks ago", overdue: true };
  return { text: `${Math.round(diff / 7)}w ago`, overdue: true };
}

function nextActionLabel(lead: CRMLead): { label: string; when: string; urgent: boolean } {
  const next = new Date(lead.next_contact_at);
  const diff = Math.round((next.getTime() - Date.now()) / 86400000);
  const upcoming = lead.scheduled_actions.find((a) => a.status === "upcoming");
  const label = upcoming?.label ?? "Follow-up";
  const urgent = diff <= 0;
  const when = diff < 0 ? "Overdue" : diff === 0 ? "Today" : diff === 1 ? "Tomorrow" : `In ${diff} days`;
  return { label, when, urgent };
}

type Props = {
  lead: CRMLead;
  selected: boolean;
  onSelect: (id: string) => void;
  onOpen: (lead: CRMLead) => void;
  index: number;
};

export default function LeadRow({ lead, selected, onSelect, onOpen, index }: Props) {
  const stg = STAGE_MAP[lead.stage];
  const hue = hashToHue(lead.business_name);
  const avatarBg = `hsl(${hue} 65% 46%)`;
  const lastC = relativeTime(lead.last_contact_at);
  const nextA = nextActionLabel(lead);

  return (
    <tr
      className="group border-b border-[var(--brand-slate)] last:border-0 cursor-pointer transition-colors"
      style={{ ...(selected ? { backgroundColor: "rgba(253,248,242,0.9)" } : {}), "--i": index } as React.CSSProperties}
      onMouseEnter={(e) => { (e.currentTarget as HTMLTableRowElement).style.backgroundColor = "rgba(253,248,242,0.7)"; }}
      onMouseLeave={(e) => { (e.currentTarget as HTMLTableRowElement).style.backgroundColor = selected ? "rgba(253,248,242,0.9)" : ""; }}
      onClick={() => onOpen(lead)}
    >
      {/* Checkbox */}
      <td className="pl-4 py-3 w-8" onClick={(e) => { e.stopPropagation(); onSelect(lead.id); }}>
        <input
          type="checkbox"
          checked={selected}
          onChange={() => onSelect(lead.id)}
          className="h-4 w-4 rounded border-[var(--brand-slate)] accent-[var(--brand-coral)] cursor-pointer"
        />
      </td>

      {/* Business */}
      <td className="py-3 pr-4">
        <div className="flex items-center gap-3">
          <div
            className="h-8 w-8 rounded-full shrink-0 flex items-center justify-center text-white text-xs font-bold"
            style={{ backgroundColor: avatarBg }}
          >
            {initials(lead.business_name)}
          </div>
          <div className="min-w-0">
            <div className="font-semibold text-[13px] text-[var(--brand-navy)] truncate">{lead.business_name}</div>
            <div className="text-[10px] text-[var(--brand-muted)] truncate">{lead.contact_name} · {lead.industry}</div>
          </div>
        </div>
      </td>

      {/* Stage */}
      <td className="py-3 pr-4 whitespace-nowrap">
        <span
          className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold"
          style={{ backgroundColor: `rgba(${stg.rgb},0.12)`, color: stg.color }}
        >
          {stg.label}
        </span>
        <div className="text-[10px] text-[var(--brand-muted)] mt-0.5">Day {lead.days_in_pipeline}</div>
      </td>

      {/* Last Contact */}
      <td className="py-3 pr-4 whitespace-nowrap hidden md:table-cell">
        <div className={`text-[12px] font-medium flex items-center gap-1 ${lastC.overdue ? "text-[var(--brand-coral)]" : "text-[var(--brand-muted)]"}`}>
          {lastC.overdue && <span>⚠️</span>}
          <span>💬</span> {lastC.text}
        </div>
      </td>

      {/* Next Action */}
      <td className="py-3 pr-4 hidden lg:table-cell">
        <div className={`text-[11px] truncate max-w-[140px] ${nextA.urgent ? "font-bold text-[var(--brand-coral)]" : "text-[var(--brand-muted)]"}`}>
          {nextA.urgent && <span className="inline-block w-2 h-2 rounded-full bg-[var(--brand-coral)] mr-1 animate-pulse" />}
          {nextA.label}
        </div>
        <div className={`text-[11px] font-semibold mt-0.5 ${nextA.urgent ? "text-[var(--brand-coral)]" : "text-[var(--brand-navy)]"}`}>
          {nextA.when}
        </div>
      </td>

      {/* Likelihood */}
      <td className="py-3 pr-4 hidden sm:table-cell">
        <LikelihoodBar score={lead.likelihood_score} />
      </td>

      {/* CS Owner */}
      <td className="py-3 pr-4 whitespace-nowrap hidden xl:table-cell">
        <div className="flex items-center gap-1.5 text-[12px] text-[var(--brand-muted)]">
          <div
            className="h-6 w-6 rounded-full flex items-center justify-center text-white text-[9px] font-bold shrink-0"
            style={{ backgroundColor: `hsl(${hashToHue(lead.assigned_to)} 55% 50%)` }}
          >
            {initials(lead.assigned_to)}
          </div>
          {lead.assigned_to.split(" ")[0]}
        </div>
      </td>

      {/* Loan Amount */}
      <td className="py-3 pr-4 whitespace-nowrap hidden sm:table-cell">
        <span className="font-display text-[13px] font-bold" style={{ color: "var(--brand-coral)" }}>
          ${(lead.loan_amount / 1000).toFixed(0)}k
        </span>
      </td>

      {/* Arrow */}
      <td className="py-3 pr-4">
        <span className="opacity-0 group-hover:opacity-100 text-[var(--brand-muted)] transition-opacity">→</span>
      </td>
    </tr>
  );
}
