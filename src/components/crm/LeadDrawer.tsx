"use client";

import * as React from "react";
import type { CRMLead, LeadNote } from "@/lib/crm-seed";
import { LikelihoodRing } from "./LikelihoodScore";
import { SENTIMENT_CONFIG } from "@/lib/sentiment";
import { toast } from "sonner";

// ─── helpers ──────────────────────────────────────────────────────────────────

function initials(name: string) {
  return name.split(" ").map((p) => p[0]).join("").slice(0, 2).toUpperCase();
}
function hashToHue(s: string) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 360;
  return h;
}
function fmt$(n: number) {
  return `$${n.toLocaleString()}`;
}
function progressColor(pct: number) {
  if (pct >= 90) return "#00C896";
  if (pct >= 65) return "#F5A623";
  return "#FF6B4A";
}

const STAGE_LABELS: Record<CRMLead["stage"], string> = {
  declined: "Just Declined", nurture_30: "30-Day Nurture",
  nurture_60: "60-Day Check-in", ready: "Ready to Apply", won: "Won",
};
const STAGE_COLORS: Record<CRMLead["stage"], string> = {
  declined: "#6C63FF", nurture_30: "#F5A623", nurture_60: "#FF6B4A", ready: "#00C896", won: "#0F1F3D",
};

// ─── Tab 1: Overview ──────────────────────────────────────────────────────────

function ProgressBar({ label, current, target, unit, pct }: {
  label: string; current: number | string; target: number; unit: string; pct: number;
}) {
  return (
    <div className="mb-3">
      <div className="flex justify-between text-xs mb-1">
        <span className="font-medium text-[var(--brand-navy)]">{label}</span>
        <span className="text-[var(--brand-muted)]">
          {typeof current === "number" ? current.toLocaleString() : current}{unit}
          <span className="mx-1 opacity-40">→</span>
          Target {target.toLocaleString()}{unit}
        </span>
      </div>
      <div className="h-2 rounded-full bg-[#E8E4DD] overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-700"
          style={{ width: `${pct}%`, backgroundColor: progressColor(pct) }}
        />
      </div>
      <div className="text-right text-[10px] mt-0.5" style={{ color: progressColor(pct) }}>{pct}%</div>
    </div>
  );
}

function OverviewTab({ lead }: { lead: CRMLead }) {
  const dd = lead.decline_details;
  const revPct  = Math.min(100, Math.round((lead.monthly_revenue / dd.revenue_target) * 100));
  const moPct   = Math.min(100, Math.round((lead.time_in_business / dd.months_target) * 100));
  const crPct   = Math.min(100, Math.round((lead.credit_score / dd.credit_target) * 100));

  return (
    <div className="space-y-4">
      {/* Decline snapshot */}
      <div className="rounded-xl border border-[var(--brand-slate)] bg-[rgba(253,248,242,0.6)] p-4">
        <div className="text-xs font-semibold text-[var(--brand-muted)] uppercase tracking-wide mb-3">Decline Snapshot</div>
        <ProgressBar label="Monthly Revenue"   current={fmt$(lead.monthly_revenue)}  target={dd.revenue_target}  unit="/mo" pct={revPct} />
        <ProgressBar label="Time in Business"  current={lead.time_in_business}       target={dd.months_target}   unit="mo"  pct={moPct} />
        <ProgressBar label="Credit Score"      current={lead.credit_score}           target={dd.credit_target}   unit=""    pct={crPct} />
        <div className="mt-3 flex items-center justify-between rounded-lg bg-white border border-[var(--brand-slate)] px-3 py-2">
          <span className="text-xs font-semibold text-[var(--brand-navy)]">Readiness Score</span>
          <span className="font-display text-lg font-bold" style={{ color: progressColor(lead.readiness_score) }}>
            {lead.readiness_score}%
          </span>
        </div>
      </div>

      {/* Quick stats */}
      <div className="grid grid-cols-2 gap-3">
        {[
          { label: "Days in Pipeline",   value: `${lead.days_in_pipeline}d` },
          { label: "Messages Sent",      value: `${lead.conversation.filter((m) => m.sender === "fin").length} msgs` },
          { label: "Applicant Replies",  value: `${lead.conversation.filter((m) => m.sender === "applicant").length} replies` },
          { label: "Engagement",         value: lead.likelihood_score >= 70 ? "High" : lead.likelihood_score >= 40 ? "Medium" : "Low" },
        ].map((s) => (
          <div key={s.label} className="rounded-xl border border-[var(--brand-slate)] bg-white p-3 text-center">
            <div className="font-display text-xl font-bold text-[var(--brand-navy)]">{s.value}</div>
            <div className="text-[10px] text-[var(--brand-muted)] mt-0.5">{s.label}</div>
          </div>
        ))}
      </div>

      {/* CS Owner card */}
      <div className="rounded-xl border border-[var(--brand-slate)] bg-white p-4">
        <div className="text-xs font-semibold text-[var(--brand-muted)] uppercase tracking-wide mb-3">CS Owner</div>
        <div className="flex items-center gap-3">
          <div
            className="h-9 w-9 rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0"
            style={{ backgroundColor: `hsl(${hashToHue(lead.assigned_to)} 55% 50%)` }}
          >
            {initials(lead.assigned_to)}
          </div>
          <div>
            <div className="font-semibold text-[13px] text-[var(--brand-navy)]">{lead.assigned_to}</div>
            <div className="text-[11px] text-[var(--brand-muted)]">
              Last action {new Date(lead.last_contact_at).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
            </div>
          </div>
        </div>
        {lead.notes[0] && (
          <div className="mt-3 rounded-lg bg-[rgba(253,248,242,0.8)] border border-[var(--brand-slate)] px-3 py-2 text-xs text-[var(--brand-navy)] italic">
            &ldquo;{lead.notes[0].text}&rdquo;
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Tab 2: Conversation ─────────────────────────────────────────────────────

function ConversationTab({ lead }: { lead: CRMLead }) {
  const [message, setMessage] = React.useState("");
  const [sending, setSending] = React.useState(false);
  const bottomRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [lead.id]);

  let lastDate = "";

  async function sendMessage() {
    if (!message.trim()) return;
    setSending(true);
    try {
      await fetch("/api/trigger/nudge", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ applicant_id: lead.id, message: message.trim() }),
      });
      toast.success("Message queued via Bethany.");
      setMessage("");
    } catch {
      toast.error("Send failed.");
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 overflow-y-auto space-y-4 pr-1 max-h-[400px]">
        {lead.conversation.map((msg) => {
          const d = new Date(msg.timestamp).toLocaleDateString("en-US", { month: "long", day: "numeric" });
          const showDate = d !== lastDate;
          lastDate = d;
          const isFin = msg.sender === "fin";
          const sentiment = msg.sender === "applicant" && msg.sentiment ? SENTIMENT_CONFIG[msg.sentiment] : null;

          return (
            <React.Fragment key={msg.id}>
              {showDate && (
                <div className="text-center text-[10px] text-[var(--brand-muted)] py-1">{d}</div>
              )}
              <div className={`flex ${isFin ? "justify-start" : "justify-end"}`}>
                <div className={`max-w-[85%] ${isFin ? "" : "items-end flex flex-col"}`}>
                  <div className={`flex items-center gap-2 mb-1 ${isFin ? "" : "flex-row-reverse"}`}>
                    <div
                      className="h-6 w-6 rounded-full flex items-center justify-center text-white text-[9px] font-bold shrink-0"
                      style={{ backgroundColor: isFin ? "var(--brand-coral)" : `hsl(${hashToHue(lead.contact_name)} 55% 46%)` }}
                    >
                      {isFin ? "B" : initials(lead.contact_name)}
                    </div>
                    <span className="text-[10px] font-semibold text-[var(--brand-muted)]">
                      {isFin ? "Bethany" : lead.contact_name}
                    </span>
                    <span className="text-[10px] text-[var(--brand-muted)] opacity-60">
                      {new Date(msg.timestamp).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })}
                    </span>
                    {sentiment && (
                      <span
                        title={sentiment.label}
                        className="text-[10px] px-1.5 py-0.5 rounded-full font-medium"
                        style={{ backgroundColor: sentiment.bg, color: sentiment.color }}
                      >
                        {sentiment.emoji}
                      </span>
                    )}
                  </div>
                  <div
                    className="rounded-2xl px-3 py-2 text-[13px] leading-relaxed"
                    style={isFin
                      ? { backgroundColor: "#fff", border: "1px solid #E8E4DD", borderTopLeftRadius: 4 }
                      : { backgroundColor: "#FFF0EC", border: "1px solid rgba(255,107,74,0.15)", borderTopRightRadius: 4 }
                    }
                  >
                    {msg.message}
                  </div>
                  <div className="mt-1 text-[10px] text-[var(--brand-muted)] opacity-60 px-1">
                    {msg.channel === "email" ? "📧 Email" : msg.channel === "chat" ? "💬 Chat" : "📞 Call"}
                  </div>
                </div>
              </div>
            </React.Fragment>
          );
        })}
        <div ref={bottomRef} />
      </div>

      {/* Quick reply */}
      <div className="mt-4 border-t border-[var(--brand-slate)] pt-3">
        <div className="flex gap-2">
          <input
            type="text"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter") void sendMessage(); }}
            placeholder="Type a message to send via Bethany…"
            className="flex-1 h-10 px-3 rounded-xl border border-[var(--brand-slate)] text-sm bg-white text-[var(--brand-navy)] placeholder:text-[var(--brand-muted)] focus:outline-none focus:ring-2 focus:ring-[rgba(255,107,74,0.2)]"
          />
          <button
            type="button"
            disabled={sending || !message.trim()}
            onClick={() => void sendMessage()}
            className="h-10 px-4 rounded-xl bg-[var(--brand-coral)] text-white text-sm font-semibold hover:brightness-95 disabled:opacity-50"
          >
            {sending ? "…" : "Send →"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Tab 3: Next Actions ─────────────────────────────────────────────────────

function NextActionsTab({ lead }: { lead: CRMLead }) {
  return (
    <div className="space-y-4">
      <div>
        <div className="text-xs font-semibold text-[var(--brand-muted)] uppercase tracking-wide mb-3">Scheduled Automation</div>
        <div className="space-y-2">
          {lead.scheduled_actions.map((a) => {
            const icon = a.status === "done" ? "✅" : a.status === "overdue" ? "❌" : "⏳";
            const color = a.status === "done" ? "#9E9589" : a.status === "overdue" ? "#FF6B4A" : "#0F1F3D";
            const dim = a.status === "done";
            return (
              <div key={a.id} className={`flex items-start gap-3 px-3 py-2.5 rounded-xl border border-[var(--brand-slate)] ${dim ? "bg-[rgba(232,228,221,0.2)]" : "bg-white"}`}>
                <span className="text-base leading-none mt-0.5">{icon}</span>
                <div className="flex-1 min-w-0">
                  <div className={`text-[12px] font-semibold ${dim ? "text-[var(--brand-muted)]" : "text-[var(--brand-navy)]"} ${a.status === "overdue" ? "text-[var(--brand-coral)]" : ""}`}>
                    {a.label}
                  </div>
                  {a.trigger && <div className="text-[10px] text-[var(--brand-muted)]">Triggers when: {a.trigger}</div>}
                </div>
                <span className="text-[10px] shrink-0" style={{ color }}>
                  {a.date ? new Date(a.date).toLocaleDateString("en-US", { month: "short", day: "numeric" }) : "—"}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      <div>
        <div className="text-xs font-semibold text-[var(--brand-muted)] uppercase tracking-wide mb-3">Recommended Actions</div>
        <div className="space-y-2">
          {[
            { icon: "💡", text: `${lead.contact_name} recently showed strong engagement — follow up to verify their progress before Bethany's next nudge.`, primary: "Log a note", secondary: "Send now" },
            { icon: "📞", text: `This lead hasn't been called personally. A 5-minute check-in could significantly improve conversion odds.`, primary: "Log call", secondary: "Dismiss" },
          ].map((r, i) => (
            <div key={i} className="rounded-xl bg-white border border-[var(--brand-slate)] p-3" style={{ borderLeft: "3px solid var(--brand-coral)" }}>
              <div className="flex gap-2 text-[12px] text-[var(--brand-navy)]">
                <span className="shrink-0">{r.icon}</span>
                <p>{r.text}</p>
              </div>
              <div className="mt-2 flex gap-2">
                <button
                  type="button"
                  onClick={() => toast.success("Action logged.")}
                  className="text-[11px] font-semibold px-2.5 py-1 rounded-lg border border-[var(--brand-slate)] text-[var(--brand-navy)] hover:bg-[rgba(15,31,61,0.04)] transition-colors"
                >
                  {r.primary}
                </button>
                <button
                  type="button"
                  onClick={() => toast.success(r.secondary === "Send now" ? "Message sent." : "Dismissed.")}
                  className="text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-[var(--brand-coral)] text-white hover:brightness-95 transition-[filter]"
                >
                  {r.secondary}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── Tab 4: Notes ────────────────────────────────────────────────────────────

function NotesTab({ lead }: { lead: CRMLead }) {
  const [notes, setNotes] = React.useState<LeadNote[]>(lead.notes);
  const [text, setText] = React.useState("");

  function addNote() {
    if (!text.trim()) return;
    const n: LeadNote = {
      id: `local-${Date.now()}`,
      author: "You",
      date: new Date().toISOString().slice(0, 10),
      text: text.trim(),
    };
    setNotes((prev) => [...prev, n]);
    setText("");
    toast.success("Note saved.");
  }

  return (
    <div className="flex flex-col gap-4 h-full">
      <div className="flex-1 space-y-3 overflow-y-auto max-h-[380px]">
        {notes.length === 0 && (
          <p className="text-sm text-[var(--brand-muted)]">No notes yet. Add the first one below.</p>
        )}
        {notes.map((n) => {
          const hue = hashToHue(n.author);
          return (
            <div key={n.id} className="rounded-xl border border-[var(--brand-slate)] bg-white p-3">
              <div className="flex items-center gap-2 mb-2">
                <div
                  className="h-6 w-6 rounded-full flex items-center justify-center text-white text-[9px] font-bold shrink-0"
                  style={{ backgroundColor: `hsl(${hue} 55% 46%)` }}
                >
                  {initials(n.author)}
                </div>
                <span className="text-[11px] font-semibold text-[var(--brand-navy)]">{n.author}</span>
                <span className="text-[10px] text-[var(--brand-muted)] ml-auto">{n.date}</span>
              </div>
              <p className="text-[13px] text-[var(--brand-navy)] leading-relaxed">{n.text}</p>
            </div>
          );
        })}
      </div>

      <div className="border-t border-[var(--brand-slate)] pt-3">
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Write a note (internal only)…"
          className="w-full min-h-[80px] rounded-xl border border-[var(--brand-slate)] px-3 py-2 text-sm text-[var(--brand-navy)] bg-white resize-none focus:outline-none focus:ring-2 focus:ring-[rgba(255,107,74,0.2)]"
        />
        <button
          type="button"
          onClick={addNote}
          disabled={!text.trim()}
          className="mt-2 h-9 px-4 rounded-xl bg-[var(--brand-navy)] text-[var(--brand-cream)] text-sm font-semibold hover:opacity-90 disabled:opacity-50"
        >
          Save note
        </button>
      </div>
    </div>
  );
}

// ─── Drawer Shell ─────────────────────────────────────────────────────────────

type Tab = "overview" | "conversation" | "actions" | "notes";

export default function LeadDrawer({ lead, onClose }: { lead: CRMLead; onClose: () => void }) {
  const [tab, setTab] = React.useState<Tab>("overview");

  const stageColor = STAGE_COLORS[lead.stage];
  const hue = hashToHue(lead.business_name);

  const TABS: { id: Tab; label: string }[] = [
    { id: "overview",      label: "Overview" },
    { id: "conversation",  label: "Conversation" },
    { id: "actions",       label: "Next Actions" },
    { id: "notes",         label: `Notes ${lead.notes.length > 0 ? `(${lead.notes.length})` : ""}` },
  ];

  return (
    <div
      className="h-full flex flex-col bg-[var(--brand-cream)] border-l border-[var(--brand-slate)] overflow-hidden"
      style={{ animation: "drawerSlide 0.25s cubic-bezier(0.16,1,0.3,1) both" }}
    >
      {/* Header */}
      <div className="p-5 border-b border-[var(--brand-slate)] bg-white/80">
        <div className="flex items-start gap-3">
          <div
            className="h-12 w-12 rounded-xl flex items-center justify-center text-white font-bold text-sm shrink-0"
            style={{ backgroundColor: `hsl(${hue} 65% 46%)` }}
          >
            {initials(lead.business_name)}
          </div>
          <div className="flex-1 min-w-0">
            <div className="font-display text-xl font-bold text-[var(--brand-navy)] truncate">{lead.business_name}</div>
            <div className="text-xs text-[var(--brand-muted)] mt-0.5">{lead.contact_name} · {lead.industry}{lead.location ? ` · ${lead.location}` : ""}</div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="h-8 w-8 rounded-lg flex items-center justify-center text-[var(--brand-muted)] hover:bg-[rgba(15,31,61,0.06)] transition-colors shrink-0 text-lg"
          >
            ×
          </button>
        </div>

        <div className="mt-3 flex items-center gap-3 flex-wrap">
          <span
            className="inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-semibold"
            style={{ backgroundColor: `${stageColor}18`, color: stageColor }}
          >
            {STAGE_LABELS[lead.stage]}
          </span>
          <LikelihoodRing score={lead.likelihood_score} size={48} />
          <span className="font-display text-lg font-bold ml-auto" style={{ color: "var(--brand-coral)" }}>
            ${(lead.loan_amount / 1000).toFixed(0)}k
          </span>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-[var(--brand-slate)] bg-white/60 px-4">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className="px-3 py-3 text-xs font-semibold transition-colors border-b-2 -mb-px"
            style={tab === t.id
              ? { borderColor: "var(--brand-coral)", color: "var(--brand-navy)" }
              : { borderColor: "transparent", color: "var(--brand-muted)" }
            }
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Tab content */}
      <div className="flex-1 overflow-y-auto p-5">
        {tab === "overview"     && <OverviewTab     lead={lead} />}
        {tab === "conversation" && <ConversationTab lead={lead} />}
        {tab === "actions"      && <NextActionsTab  lead={lead} />}
        {tab === "notes"        && <NotesTab        lead={lead} />}
      </div>
    </div>
  );
}
