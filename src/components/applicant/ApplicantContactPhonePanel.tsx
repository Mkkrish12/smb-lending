"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import VapiCallButton from "./VapiCallButton";

type Props = {
  applicantId: string;
  initialPhone?: string | null;
  enableLiveApi: boolean;
  vapiOutboundEnabled: boolean;
};

export default function ApplicantContactPhonePanel({
  applicantId,
  initialPhone,
  enableLiveApi,
  vapiOutboundEnabled,
}: Props) {
  const router = useRouter();
  const [phone, setPhone] = React.useState(initialPhone ?? "");
  const [saving, setSaving] = React.useState(false);

  React.useEffect(() => {
    setPhone(initialPhone ?? "");
  }, [initialPhone]);

  return (
    <div className="rounded-2xl border border-[var(--brand-slate)] bg-white/90 p-4 shadow-[0_2px_12px_rgba(15,31,61,0.06)]">
      <div className="text-xs font-semibold text-[var(--brand-muted)] uppercase tracking-wide">
        Outbound voice (Vapi)
      </div>
      <p className="mt-1 text-sm text-[var(--brand-muted)]">
        Save a mobile or direct line in E.164 (e.g. +15551234567) for demo outbound calls.
      </p>
      <div className="mt-3 flex flex-col sm:flex-row gap-2">
        <input
          type="tel"
          autoComplete="tel"
          placeholder="+15551234567"
          disabled={!enableLiveApi}
          className="flex-1 h-10 rounded-xl border border-[var(--brand-slate)] px-3 text-sm text-[var(--brand-navy)] bg-white disabled:opacity-60"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
        />
        <button
          type="button"
          disabled={!enableLiveApi || saving}
          className="h-10 px-4 rounded-xl bg-[var(--brand-navy)] text-[var(--brand-cream)] text-sm font-semibold hover:opacity-95 disabled:opacity-50"
          onClick={() => {
            if (!enableLiveApi) {
              toast.message("Connect Supabase to save contact phone.");
              return;
            }
            setSaving(true);
            void fetch(`/api/applicants/${applicantId}`, {
              method: "PATCH",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ contact_phone: phone.trim() || null }),
            })
              .then(async (res) => {
                const j = (await res.json().catch(() => ({}))) as { error?: string };
                if (!res.ok) throw new Error(j.error ?? "Save failed");
                toast.success("Contact phone saved.");
                router.refresh();
              })
              .catch((e) => {
                toast.error(e instanceof Error ? e.message : "Save failed");
              })
              .finally(() => setSaving(false));
          }}
        >
          {saving ? "Saving…" : "Save phone"}
        </button>
      </div>
      <div className="mt-3">
        <VapiCallButton
          applicantId={applicantId}
          phone={phone}
          enableLiveApi={enableLiveApi}
          vapiOutboundEnabled={vapiOutboundEnabled}
          className="w-full sm:w-auto inline-flex items-center justify-center h-10 px-4 rounded-xl bg-[rgba(108,99,255,0.12)] border border-[rgba(108,99,255,0.35)] text-sm font-semibold text-[var(--brand-navy)] hover:bg-[rgba(108,99,255,0.18)] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        />
      </div>
    </div>
  );
}
