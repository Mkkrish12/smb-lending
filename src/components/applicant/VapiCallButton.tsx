"use client";

import * as React from "react";
import Vapi from "@vapi-ai/web";
import { toast } from "sonner";

type Status = "idle" | "connecting" | "connected";

type Props = {
  applicantId: string;
  businessName: string;
  declineReason?: string;
  monthlyRevenue?: number | null;
  creditScore?: number | null;
  timeInBusiness?: number | null;
  className?: string;
};

const PUBLIC_KEY = process.env.NEXT_PUBLIC_VAPI_PUBLIC_KEY;
const ASSISTANT_ID = process.env.NEXT_PUBLIC_VAPI_ASSISTANT_ID;

export default function VapiCallButton({
  applicantId,
  businessName,
  declineReason,
  monthlyRevenue,
  creditScore,
  timeInBusiness,
  className,
}: Props) {
  const vapiRef = React.useRef<Vapi | null>(null);
  const [status, setStatus] = React.useState<Status>("idle");
  const [isSpeaking, setIsSpeaking] = React.useState(false);
  const [volume, setVolume] = React.useState(0);

  React.useEffect(() => {
    if (!PUBLIC_KEY) return;
    const vapi = new Vapi(PUBLIC_KEY);
    vapiRef.current = vapi;
    vapi.on("call-start", () => setStatus("connected"));
    vapi.on("call-end", () => {
      setStatus("idle");
      setIsSpeaking(false);
      setVolume(0);
    });
    vapi.on("speech-start", () => setIsSpeaking(true));
    vapi.on("speech-end", () => setIsSpeaking(false));
    vapi.on("volume-level", (v: number) => setVolume(v));
    vapi.on("error", (e: unknown) => {
      console.error("Vapi error", e);
      toast.error("Call failed — check console for details.");
      setStatus("idle");
    });
    return () => {
      try { vapi.stop(); } catch {}
    };
  }, []);

  if (!PUBLIC_KEY || !ASSISTANT_ID) {
    return (
      <button
        disabled
        title="Set NEXT_PUBLIC_VAPI_PUBLIC_KEY and NEXT_PUBLIC_VAPI_ASSISTANT_ID in .env.local"
        className={className ?? defaultClass("idle")}
      >
        <PhoneIcon /> Call with Vapi
      </button>
    );
  }

  const isConnected = status === "connected";
  const isConnecting = status === "connecting";
  const pulseScale = isConnected ? 1 + Math.min(volume * 0.5, 0.3) : 1;

  function handleClick() {
    if (!vapiRef.current) return;
    if (isConnected || isConnecting) {
      vapiRef.current.stop();
      setStatus("idle");
    } else {
      setStatus("connecting");
      const variables: Record<string, string | number | boolean> = {
        business_name: businessName,
        applicant_id: applicantId,
      };
      if (declineReason) variables.decline_reason = declineReason;
      if (monthlyRevenue != null) variables.monthly_revenue = monthlyRevenue;
      if (creditScore != null) variables.credit_score = creditScore;
      if (timeInBusiness != null) variables.time_in_business = timeInBusiness;

      vapiRef.current.start(ASSISTANT_ID!, {
        variableValues: variables,
      });
    }
  }

  const label = isConnecting
    ? "Connecting…"
    : isConnected
      ? isSpeaking ? "Maya speaking…" : "End call"
      : "Call with Vapi";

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
