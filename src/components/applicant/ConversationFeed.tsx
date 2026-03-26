"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import type { ContactEventRow } from "@/lib/applicantQueries";
import { getFullMessageFromEvent } from "@/lib/contactEventUtils";

type VapiMeta = {
  vapi_call_id?: string;
  event?: string;
  transcript?: string;
  structured?: {
    call_summary?: string;
    eligibility_assessment?: string;
    call_sentiment?: string;
    open_to_reapply?: boolean;
    monthly_revenue_reported?: number;
    credit_score_band?: string;
    time_in_business_months?: number;
    existing_debt?: number;
    top_gap?: string;
    recommended_product?: string;
    next_action?: string;
    readiness_score_estimate?: number;
    financing_purpose?: string;
  };
};

const SENTIMENT_COLOR: Record<string, string> = {
  positive: "text-emerald-600",
  neutral: "text-[var(--brand-muted)]",
  negative: "text-amber-600",
  hostile: "text-red-500",
};

const ASSESSMENT_LABEL: Record<string, { label: string; color: string }> = {
  strong_candidate: { label: "Strong candidate", color: "bg-emerald-50 text-emerald-700 border-emerald-200" },
  close_needs_work: { label: "Close — needs work", color: "bg-amber-50 text-amber-700 border-amber-200" },
  not_ready_yet: { label: "Not ready yet", color: "bg-red-50 text-red-600 border-red-200" },
  unknown: { label: "Unknown", color: "bg-gray-50 text-gray-500 border-gray-200" },
};

function VapiCallCard({ ev }: { ev: ContactEventRow }) {
  const meta = (ev.metadata ?? {}) as VapiMeta;
  const s = meta.structured;
  const [showTranscript, setShowTranscript] = React.useState(false);
  const assessment = ASSESSMENT_LABEL[s?.eligibility_assessment ?? "unknown"] ?? ASSESSMENT_LABEL.unknown;
  const sentimentClass = SENTIMENT_COLOR[s?.call_sentiment ?? "neutral"] ?? SENTIMENT_COLOR.neutral;

  return (
    <div className="rounded-2xl border border-[rgba(108,99,255,0.25)] bg-[rgba(108,99,255,0.03)] px-4 py-3">
      {/* Header */}
      <div className="flex items-center gap-2 mb-2">
        <div
          className="h-6 w-6 rounded-full flex items-center justify-center font-bold text-white text-[10px]"
          style={{ background: "linear-gradient(135deg,#6c63ff,#ff6b4a)" }}
        >
          M
        </div>
        <span className="text-[10px] font-semibold text-[var(--brand-muted)]">Bethany · Vapi call</span>
        <span className="ml-auto text-[10px] text-[var(--brand-muted)]">
          {new Date(ev.created_at).toLocaleString()}
        </span>
      </div>

      {/* Summary */}
      {s?.call_summary ? (
        <p className="text-sm text-[var(--brand-navy)] leading-relaxed">{s.call_summary}</p>
      ) : (
        <p className="text-sm text-[var(--brand-muted)]">{ev.message_preview}</p>
      )}

      {/* Assessment badge + sentiment */}
      {s && (
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <span className={`inline-flex items-center px-2 py-0.5 rounded-full border text-[11px] font-semibold ${assessment.color}`}>
            {assessment.label}
          </span>
          {s.call_sentiment && (
            <span className={`text-[11px] font-medium capitalize ${sentimentClass}`}>
              {s.call_sentiment} sentiment
            </span>
          )}
          {s.open_to_reapply != null && (
            <span className={`text-[11px] font-medium ${s.open_to_reapply ? "text-emerald-600" : "text-[var(--brand-muted)]"}`}>
              {s.open_to_reapply ? "✓ Open to reapply" : "✗ Not ready to reapply"}
            </span>
          )}
        </div>
      )}

      {/* Data grid */}
      {s && (
        <div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1 text-[11px]">
          {s.monthly_revenue_reported != null && (
            <div>
              <span className="text-[var(--brand-muted)]">Revenue reported </span>
              <span className="font-semibold text-[var(--brand-navy)]">
                ${s.monthly_revenue_reported.toLocaleString()}/mo
              </span>
            </div>
          )}
          {s.credit_score_band && s.credit_score_band !== "unknown" && (
            <div>
              <span className="text-[var(--brand-muted)]">Credit band </span>
              <span className="font-semibold text-[var(--brand-navy)]">
                {s.credit_score_band.replace(/_/g, " ")}
              </span>
            </div>
          )}
          {s.time_in_business_months != null && (
            <div>
              <span className="text-[var(--brand-muted)]">Time in biz </span>
              <span className="font-semibold text-[var(--brand-navy)]">
                {s.time_in_business_months} months
              </span>
            </div>
          )}
          {s.existing_debt != null && (
            <div>
              <span className="text-[var(--brand-muted)]">Existing debt </span>
              <span className="font-semibold text-[var(--brand-navy)]">
                ${s.existing_debt.toLocaleString()}
              </span>
            </div>
          )}
          {s.readiness_score_estimate != null && (
            <div>
              <span className="text-[var(--brand-muted)]">Est. readiness </span>
              <span className="font-semibold text-[var(--brand-navy)]">
                {s.readiness_score_estimate}%
              </span>
            </div>
          )}
          {s.recommended_product && s.recommended_product !== "unknown" && (
            <div className="col-span-2">
              <span className="text-[var(--brand-muted)]">Best fit </span>
              <span className="font-semibold text-[var(--brand-navy)]">
                {s.recommended_product.replace(/_/g, " ")}
              </span>
            </div>
          )}
          {s.top_gap && (
            <div className="col-span-2">
              <span className="text-[var(--brand-muted)]">Top gap </span>
              <span className="font-semibold text-[var(--brand-navy)]">{s.top_gap}</span>
            </div>
          )}
          {s.next_action && (
            <div className="col-span-2">
              <span className="text-[var(--brand-muted)]">Next action </span>
              <span className="font-semibold text-[var(--brand-navy)]">{s.next_action}</span>
            </div>
          )}
        </div>
      )}

      {/* Transcript toggle */}
      {meta.transcript && (
        <div className="mt-3">
          <button
            type="button"
            onClick={() => setShowTranscript((v) => !v)}
            className="text-[11px] font-semibold text-[rgba(108,99,255,0.8)] hover:text-[var(--brand-navy)] transition-colors"
          >
            {showTranscript ? "Hide transcript ▲" : "Show full transcript ▼"}
          </button>
          {showTranscript && (
            <pre className="mt-2 text-[11px] leading-relaxed text-[var(--brand-navy)] whitespace-pre-wrap font-body max-h-64 overflow-y-auto bg-white border border-[var(--brand-slate)] rounded-xl p-3">
              {meta.transcript}
            </pre>
          )}
        </div>
      )}
    </div>
  );
}

type LocalCallEvent = ContactEventRow & { _local?: true };

export default function ConversationFeed({
  applicantId,
  events,
  enableLiveApi,
}: {
  applicantId: string;
  events: ContactEventRow[];
  enableLiveApi: boolean;
}) {
  const router = useRouter();
  const [note, setNote] = React.useState("");
  const [sending, setSending] = React.useState(false);
  // Holds call summaries captured client-side before the server refreshes
  const [localCalls, setLocalCalls] = React.useState<LocalCallEvent[]>([]);

  React.useEffect(() => {
    // Immediately add the call to local state so it shows without a page reload
    function onCallEnded(e: Event) {
      const d = (e as CustomEvent<Record<string, unknown>>).detail;
      if (d.applicant_id !== applicantId) return;

      const localEv: LocalCallEvent = {
        id: `local-${Date.now()}`,
        applicant_id: applicantId,
        event_type: "vapi_call",
        message_preview:
          typeof d.summary === "string"
            ? d.summary
            : typeof d.transcript === "string"
              ? (d.transcript as string).slice(0, 280)
              : "Vapi call ended",
        created_at: new Date().toISOString(),
        metadata: {
          event: "end-of-call-report",
          vapi_call_id: d.vapi_call_id ?? null,
          ended_reason: d.ended_reason ?? null,
          structured: (d.structured ?? null) as Record<string, unknown> | null,
          transcript: typeof d.transcript === "string" ? d.transcript : null,
        } as Record<string, unknown>,
        _local: true,
      };
      setLocalCalls((prev) => [...prev, localEv]);
    }

    // Once saved to DB, trigger a server refresh and clear local duplicates
    function onCallSaved(e: Event) {
      const d = (e as CustomEvent<{ applicant_id?: string }>).detail;
      if (d.applicant_id === applicantId) {
        setTimeout(() => {
          router.refresh();
          setLocalCalls([]);
        }, 800);
      }
    }

    window.addEventListener("vapi-call-ended", onCallEnded);
    window.addEventListener("vapi-call-saved", onCallSaved);
    return () => {
      window.removeEventListener("vapi-call-ended", onCallEnded);
      window.removeEventListener("vapi-call-saved", onCallSaved);
    };
  }, [applicantId, router]);

  const agentMessages = events.filter((e) => e.event_type === "agent_message");
  const vapiCalls = events.filter((e) => e.event_type === "vapi_call");

  // Merge server events with any local-only calls, deduplicate by call_id
  const serverCallIds = new Set(
    vapiCalls.map((e) => (e.metadata as Record<string, unknown> | null)?.vapi_call_id).filter(Boolean)
  );
  const pendingLocals = localCalls.filter((lc) => {
    const id = (lc.metadata as Record<string, unknown> | null)?.vapi_call_id;
    return !id || !serverCallIds.has(id);
  });

  const allEvents = [...events, ...pendingLocals]
    .filter((e) => e.event_type === "agent_message" || e.event_type === "vapi_call")
    .sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());

  async function sendNudge() {
    if (!enableLiveApi) {
      toast.message("Connect Supabase to send messages from the app.");
      return;
    }
    setSending(true);
    try {
      const res = await fetch("/api/trigger/nudge", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ applicant_id: applicantId }),
      });
      const j = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) throw new Error(j.error ?? "Failed");
      toast.success("Message sent.");
      setNote("");
      router.refresh();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed");
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="border border-[var(--brand-slate)] bg-white/90 rounded-2xl shadow-[0_2px_12px_rgba(15,31,61,0.06)] p-5 flex flex-col min-h-[420px]">
      <div className="flex items-baseline justify-between gap-2">
        <h2 className="font-display text-xl font-bold text-[var(--brand-navy)]">
          Conversations
        </h2>
        <div className="flex gap-2 text-[10px] text-[var(--brand-muted)]">
          {agentMessages.length > 0 && <span>{agentMessages.length} message{agentMessages.length !== 1 ? "s" : ""}</span>}
          {(vapiCalls.length + pendingLocals.length) > 0 && (
            <span>{vapiCalls.length + pendingLocals.length} call{vapiCalls.length + pendingLocals.length !== 1 ? "s" : ""}</span>
          )}
        </div>
      </div>

      <div className="mt-4 flex-1 space-y-3 overflow-y-auto max-h-[480px] pr-1">
        {allEvents.length === 0 ? (
          <p className="text-sm text-[var(--brand-muted)]">
            No activity yet. Use <strong>Call with Vapi</strong> on the dashboard or <strong>Send Nudge</strong> to start the recovery conversation.
          </p>
        ) : (
          allEvents.map((ev) => {
            if (ev.event_type === "vapi_call") {
              return <VapiCallCard key={ev.id} ev={ev} />;
            }
            return (
              <div key={ev.id} className="flex justify-start">
                <div className="max-w-[95%] rounded-2xl rounded-tl-sm border border-[var(--brand-slate)] bg-white px-3 py-2 shadow-[0_2px_8px_rgba(15,31,61,0.05)]">
                  <div className="flex items-center gap-2 mb-1">
                    <div
                      className="h-6 w-6 rounded-full flex items-center justify-center font-display font-bold text-[var(--brand-cream)] text-[10px]"
                      style={{ background: "var(--brand-coral)" }}
                    >
                      F
                    </div>
                    <span className="text-[10px] font-semibold text-[var(--brand-muted)]">Recovery</span>
                    <span className="ml-auto text-[10px] text-[var(--brand-muted)]">
                      {new Date(ev.created_at).toLocaleString()}
                    </span>
                  </div>
                  <p className="text-sm text-[var(--brand-navy)] whitespace-pre-wrap leading-relaxed">
                    {getFullMessageFromEvent(ev)}
                  </p>
                </div>
              </div>
            );
          })
        )}
      </div>

      <div className="mt-4 pt-4 border-t border-[var(--brand-slate)]">
        <label className="text-xs font-semibold text-[var(--brand-muted)]">
          Send manual follow-up
        </label>
        <textarea
          className="mt-1 w-full min-h-[72px] rounded-xl border border-[var(--brand-slate)] px-3 py-2 text-sm text-[var(--brand-navy)] bg-white resize-y"
          placeholder="Note for your team…"
          value={note}
          onChange={(e) => setNote(e.target.value)}
        />
        <button
          type="button"
          disabled={sending}
          onClick={() => void sendNudge()}
          className="mt-2 w-full h-10 rounded-xl bg-[var(--brand-coral)] text-white text-sm font-semibold hover:brightness-95 disabled:opacity-60"
        >
          {sending ? "Sending…" : "Send recovery nudge"}
        </button>
      </div>
    </div>
  );
}
