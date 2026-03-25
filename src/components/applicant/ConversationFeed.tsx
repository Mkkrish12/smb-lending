"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import type { ContactEventRow } from "@/lib/applicantQueries";
import { getFullMessageFromEvent } from "@/lib/contactEventUtils";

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

  const messages = events.filter((e) => e.event_type === "agent_message");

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
      <h2 className="font-display text-xl font-bold text-[var(--brand-navy)]">
        Conversation
      </h2>
      <p className="mt-1 text-xs text-[var(--brand-muted)]">
        Recovery agent messages (Fundwell tone).
      </p>

      <div className="mt-4 flex-1 space-y-3 overflow-y-auto max-h-[360px] pr-1">
        {messages.length === 0 ? (
          <p className="text-sm text-[var(--brand-muted)]">
            No agent messages yet. Use Send Nudge on the dashboard or Simulate to
            generate the first touchpoint.
          </p>
        ) : (
          messages.map((ev) => (
            <div key={ev.id} className="flex justify-start">
              <div className="max-w-[95%] rounded-2xl rounded-tl-sm border border-[var(--brand-slate)] bg-white px-3 py-2 shadow-[0_2px_8px_rgba(15,31,61,0.05)]">
                <div className="flex items-center gap-2 mb-1">
                  <div
                    className="h-6 w-6 rounded-full flex items-center justify-center font-display font-bold text-[var(--brand-cream)] text-[10px]"
                    style={{ background: "var(--brand-coral)" }}
                  >
                    F
                  </div>
                  <span className="text-[10px] font-semibold text-[var(--brand-muted)]">
                    Recovery
                  </span>
                </div>
                <p className="text-sm text-[var(--brand-navy)] whitespace-pre-wrap leading-relaxed">
                  {getFullMessageFromEvent(ev)}
                </p>
              </div>
            </div>
          ))
        )}
      </div>

      <div className="mt-4 pt-4 border-t border-[var(--brand-slate)]">
        <label className="text-xs font-semibold text-[var(--brand-muted)]">
          Send manual follow-up
        </label>
        <textarea
          className="mt-1 w-full min-h-[72px] rounded-xl border border-[var(--brand-slate)] px-3 py-2 text-sm text-[var(--brand-navy)] bg-white resize-y"
          placeholder="Optional note for your team (not sent to the model in v1)…"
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
