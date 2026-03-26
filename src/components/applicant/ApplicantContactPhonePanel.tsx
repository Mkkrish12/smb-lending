"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import VapiCallButton from "./VapiCallButton";

type Props = {
  applicantId: string;
  businessName: string;
  contactName?: string | null;
  declineReason?: string;
  monthlyRevenue?: number | null;
  creditScore?: number | null;
  timeInBusiness?: number | null;
  initialPhone?: string | null;
  enableLiveApi: boolean;
};

export default function ApplicantContactPhonePanel({
  applicantId,
  businessName,
  contactName,
  declineReason,
  monthlyRevenue,
  creditScore,
  timeInBusiness,
  initialPhone,
  enableLiveApi,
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
        Voice call (Vapi)
      </div>
      <p className="mt-1 text-sm text-[var(--brand-muted)]">
        Speak with Bethany, the AI recovery agent, right from your browser.
      </p>

      <div className="mt-3">
        <VapiCallButton
          applicantId={applicantId}
          businessName={businessName}
          contactName={contactName}
          declineReason={declineReason}
          monthlyRevenue={monthlyRevenue}
          creditScore={creditScore}
          timeInBusiness={timeInBusiness}
          className="w-full inline-flex items-center gap-2 justify-center h-10 px-4 rounded-xl bg-[rgba(108,99,255,0.12)] border border-[rgba(108,99,255,0.35)] text-sm font-semibold text-[var(--brand-navy)] hover:bg-[rgba(108,99,255,0.18)] transition-colors"
        />
      </div>

      <div className="mt-4 border-t border-[var(--brand-slate)] pt-4">
        <p className="text-xs text-[var(--brand-muted)] mb-2">
          Optional: save a phone number for PSTN outbound calls (E.164, e.g. +15551234567)
        </p>
        <div className="flex flex-col sm:flex-row gap-2">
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
            {saving ? "Saving…" : "Save"}
          </button>
        </div>
      </div>
    </div>
  );
}
