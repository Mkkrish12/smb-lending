"use client";

import { useEffect, useState } from "react";
import { getVapiInstance } from "@/lib/vapiSingleton";

type Status = "idle" | "connecting" | "connected" | "error";

export default function MayaVoiceButton({
  assistantOverrides,
}: {
  assistantOverrides?: {
    variableValues?: Record<string, string | number | boolean>;
    firstMessage?: string;
  };
}) {
  const [status, setStatus] = useState<Status>("idle");
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [volume, setVolume] = useState(0);

  useEffect(() => {
    const vapi = getVapiInstance();
    if (!vapi) return;

    function onStart() { setStatus("connected"); }
    function onEnd() { setStatus("idle"); setIsSpeaking(false); setVolume(0); }
    function onSpeechStart() { setIsSpeaking(true); }
    function onSpeechEnd() { setIsSpeaking(false); }
    function onVolume(v: number) { setVolume(v); }
    function onError(e: unknown) {
      console.error("Bethany error:", e);
      setStatus("error");
    }

    vapi.on("call-start", onStart);
    vapi.on("call-end", onEnd);
    vapi.on("speech-start", onSpeechStart);
    vapi.on("speech-end", onSpeechEnd);
    vapi.on("volume-level", onVolume);
    vapi.on("error", onError);

    return () => {
      vapi.off("call-start", onStart);
      vapi.off("call-end", onEnd);
      vapi.off("speech-start", onSpeechStart);
      vapi.off("speech-end", onSpeechEnd);
      vapi.off("volume-level", onVolume);
      vapi.off("error", onError);
    };
  }, []);

  const assistantId = process.env.NEXT_PUBLIC_VAPI_ASSISTANT_ID;
  const vapi = getVapiInstance();

  if (!vapi || !assistantId) {
    return (
      <button
        disabled
        className="inline-flex items-center gap-2 h-11 px-5 rounded-xl border border-[rgba(108,99,255,0.2)] bg-[rgba(108,99,255,0.06)] text-sm font-semibold text-[var(--brand-muted)] cursor-not-allowed opacity-60"
        title="Set NEXT_PUBLIC_VAPI_PUBLIC_KEY and NEXT_PUBLIC_VAPI_ASSISTANT_ID in .env.local"
      >
        <MicIcon />
        Talk to Bethany
      </button>
    );
  }

  const isConnected = status === "connected";
  const isConnecting = status === "connecting";
  const isError = status === "error";

  function handleClick() {
    const v = getVapiInstance();
    if (!v) return;
    if (isConnected || isConnecting) {
      v.stop();
      setStatus("idle");
    } else {
      setStatus("connecting");
      v.start(assistantId!, assistantOverrides ?? undefined);
    }
  }

  const pulseScale = isConnected ? 1 + Math.min(volume * 0.5, 0.3) : 1;

  return (
    <div className="flex flex-col items-start gap-1.5">
      <button
        onClick={handleClick}
        disabled={isError}
        className={[
          "inline-flex items-center gap-2 h-11 px-5 rounded-xl border text-sm font-semibold transition-all duration-150",
          isConnected
            ? "bg-[rgba(255,107,74,0.1)] border-[rgba(255,107,74,0.45)] text-[var(--brand-coral)]"
            : isConnecting
              ? "bg-[rgba(108,99,255,0.08)] border-[rgba(108,99,255,0.25)] text-[var(--brand-navy)] opacity-70 cursor-wait"
              : isError
                ? "bg-[rgba(220,38,38,0.06)] border-red-300 text-red-500 cursor-not-allowed"
                : "bg-[rgba(108,99,255,0.08)] border-[rgba(108,99,255,0.3)] text-[var(--brand-navy)] hover:bg-[rgba(108,99,255,0.14)]",
        ].join(" ")}
      >
        <span
          className="transition-transform duration-75"
          style={{ transform: `scale(${pulseScale})` }}
        >
          {isConnected ? <StopIcon /> : <MicIcon />}
        </span>
        {isConnecting
          ? "Connecting…"
          : isConnected
            ? isSpeaking
              ? "Bethany is speaking…"
              : "End call"
            : isError
              ? "Error — reload"
              : "Talk to Bethany"}
      </button>

      {isConnected && (
        <p className="text-xs text-[var(--brand-muted)] pl-1">
          Bethany is live — speak naturally about the lead&apos;s situation.
        </p>
      )}
    </div>
  );
}

function MicIcon() {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M12 2a3 3 0 0 1 3 3v7a3 3 0 0 1-6 0V5a3 3 0 0 1 3-3z" />
      <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
      <line x1="12" y1="19" x2="12" y2="23" />
      <line x1="8" y1="23" x2="16" y2="23" />
    </svg>
  );
}

function StopIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
      <rect x="5" y="5" width="14" height="14" rx="2" />
    </svg>
  );
}
