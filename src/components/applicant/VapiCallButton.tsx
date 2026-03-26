"use client";

import * as React from "react";
import { toast } from "sonner";
import { getVapiInstance } from "@/lib/vapiSingleton";

type Status = "idle" | "connecting" | "connected";

type Props = {
  applicantId: string;
  businessName: string;
  contactName?: string | null;
  declineReason?: string;
  monthlyRevenue?: number | null;
  creditScore?: number | null;
  timeInBusiness?: number | null;
  className?: string;
};

const ASSISTANT_ID = process.env.NEXT_PUBLIC_VAPI_ASSISTANT_ID;

export default function VapiCallButton({
  applicantId,
  businessName,
  contactName,
  declineReason,
  monthlyRevenue,
  creditScore,
  timeInBusiness,
  className,
}: Props) {
  const [status, setStatus] = React.useState<Status>("idle");
  const [isSpeaking, setIsSpeaking] = React.useState(false);
  const [volume, setVolume] = React.useState(0);

  // Track whether THIS button started the active call.
  // Important: only cleared in onEndOfCallReport (not in onEnd) to avoid a race
  // where call-end fires before end-of-call-report.
  const isActiveRef = React.useRef(false);
  const endTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  React.useEffect(() => {
    const vapi = getVapiInstance();
    if (!vapi) return;

    function onStart() { setStatus("connected"); }
    function onEnd() {
      setStatus("idle");
      setIsSpeaking(false);
      setVolume(0);
      // Don't clear isActiveRef here — end-of-call-report fires around the same
      // time and needs it. Clear after a short grace period as a safety fallback.
      endTimerRef.current = setTimeout(() => {
        isActiveRef.current = false;
      }, 3000);
    }
    function onSpeechStart() { setIsSpeaking(true); }
    function onSpeechEnd() { setIsSpeaking(false); }
    function onVolume(v: number) { setVolume(v); }
    function onError(e: unknown) {
      console.error("Vapi error", e);
      const msg =
        e && typeof e === "object" && "message" in e
          ? String((e as { message: unknown }).message)
          : "Call failed. Check mic permissions.";
      toast.error(msg);
      setStatus("idle");
      isActiveRef.current = false;
    }
    function onEndOfCallReport(report: unknown) {
      // Only save if this button started the call
      if (!isActiveRef.current) return;
      // Clear immediately so we don't double-save
      isActiveRef.current = false;
      if (endTimerRef.current) clearTimeout(endTimerRef.current);

      const r = report as Record<string, unknown> | null;
      // Vapi SDK ≥ 2.x puts structured data inside r.analysis.structuredData;
      // older builds expose it directly on r.structuredData — check both.
      const analysis = r?.analysis as Record<string, unknown> | undefined;
      const structuredData =
        (analysis?.structuredData ?? r?.structuredData) as Record<string, unknown> | undefined;
      const summaryText =
        typeof r?.summary === "string"
          ? r.summary
          : typeof analysis?.summary === "string"
            ? analysis.summary
            : undefined;
      const payload = {
        applicant_id: applicantId,
        vapi_call_id: typeof r?.callId === "string" ? r.callId : undefined,
        transcript: typeof r?.transcript === "string" ? r.transcript : undefined,
        summary: summaryText,
        structured: structuredData,
        ended_reason: typeof r?.endedReason === "string" ? r.endedReason : undefined,
      };

      // Dispatch immediately so the UI shows the summary without waiting for DB
      window.dispatchEvent(new CustomEvent("vapi-call-ended", { detail: { ...payload } }));

      void fetch("/api/vapi/call-summary", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })
        .then(() => {
          // Trigger a server refresh to sync persisted data
          window.dispatchEvent(new CustomEvent("vapi-call-saved", { detail: { applicant_id: applicantId } }));
        })
        .catch(() => {/* silent — non-critical */});
    }

    vapi.on("call-start", onStart);
    vapi.on("call-end", onEnd);
    vapi.on("speech-start", onSpeechStart);
    vapi.on("speech-end", onSpeechEnd);
    vapi.on("volume-level", onVolume);
    vapi.on("error", onError);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (vapi as any).on("end-of-call-report", onEndOfCallReport);

    return () => {
      vapi.off("call-start", onStart);
      vapi.off("call-end", onEnd);
      vapi.off("speech-start", onSpeechStart);
      vapi.off("speech-end", onSpeechEnd);
      vapi.off("volume-level", onVolume);
      vapi.off("error", onError);
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (vapi as any).off("end-of-call-report", onEndOfCallReport);
      if (endTimerRef.current) clearTimeout(endTimerRef.current);
    };
  }, [applicantId]);

  if (!process.env.NEXT_PUBLIC_VAPI_PUBLIC_KEY || !ASSISTANT_ID) {
    return (
      <button
        disabled
        title="Set NEXT_PUBLIC_VAPI_PUBLIC_KEY and NEXT_PUBLIC_VAPI_ASSISTANT_ID in .env.local"
        className={className ?? defaultClass("idle")}
      >
        <PhoneIcon /> Call with Bethany
      </button>
    );
  }

  const isConnected = status === "connected";
  const isConnecting = status === "connecting";
  const pulseScale = isConnected ? 1 + Math.min(volume * 0.5, 0.3) : 1;

  function handleClick() {
    const vapi = getVapiInstance();
    if (!vapi) return;

    if (isConnected || isConnecting) {
      vapi.stop();
      setStatus("idle");
      isActiveRef.current = false;
    } else {
      setStatus("connecting");
      isActiveRef.current = true;

      const variables: Record<string, string | number | boolean> = {
        business_name: businessName,
        applicant_id: applicantId,
      };
      if (contactName) variables.contact_name = contactName;
      if (declineReason) variables.decline_reason = declineReason;
      if (monthlyRevenue != null) variables.monthly_revenue = monthlyRevenue;
      if (creditScore != null) variables.credit_score = creditScore;
      if (timeInBusiness != null) variables.time_in_business = timeInBusiness;

      vapi.start(ASSISTANT_ID!, { variableValues: variables });
    }
  }

  const label = isConnecting
    ? "Connecting…"
    : isConnected
      ? isSpeaking ? "Bethany speaking…" : "End call"
      : "Call with Bethany";

  return (
    <button
      type="button"
      onClick={handleClick}
      className={className ?? defaultClass(status)}
    >
      <span
        className="transition-transform duration-75"
        style={{ transform: `scale(${pulseScale})` }}
      >
        {isConnected ? <StopIcon /> : <PhoneIcon />}
      </span>
      {label}
    </button>
  );
}

function defaultClass(status: Status) {
  const base =
    "inline-flex items-center gap-1.5 justify-center h-9 rounded-xl border text-sm font-semibold transition-colors";
  if (status === "connected")
    return `${base} bg-[rgba(255,107,74,0.1)] border-[rgba(255,107,74,0.45)] text-[var(--brand-coral)]`;
  if (status === "connecting")
    return `${base} bg-[rgba(108,99,255,0.06)] border-[rgba(108,99,255,0.2)] text-[var(--brand-muted)] cursor-wait`;
  return `${base} bg-[rgba(108,99,255,0.08)] border-[rgba(108,99,255,0.3)] text-[var(--brand-navy)] hover:bg-[rgba(108,99,255,0.14)]`;
}

function PhoneIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 12a19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 3.6 1.27h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 8.88a16 16 0 0 0 6.29 6.29l.98-.98a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/>
    </svg>
  );
}

function StopIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor">
      <rect x="5" y="5" width="14" height="14" rx="2" />
    </svg>
  );
}
