"use client";

import dynamic from "next/dynamic";

type MayaVoiceButtonProps = {
  assistantOverrides?: {
    variableValues?: Record<string, string | number | boolean>;
    firstMessage?: string;
  };
};

const MayaVoiceButton = dynamic(() => import("./MayaVoiceButton"), {
  ssr: false,
  loading: () => (
    <button
      disabled
      className="inline-flex items-center gap-2 h-11 px-5 rounded-xl border border-[rgba(108,99,255,0.2)] bg-[rgba(108,99,255,0.06)] text-sm font-semibold text-[var(--brand-muted)] opacity-60 cursor-not-allowed"
    >
      Talk to Bethany
    </button>
  ),
});

export default function MayaVoiceButtonClient(props: MayaVoiceButtonProps) {
  return <MayaVoiceButton {...props} />;
}
