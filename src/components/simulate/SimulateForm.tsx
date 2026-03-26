"use client";

import * as React from "react";
import { toast } from "sonner";
import MayaVoiceButton from "@/components/MayaVoiceButtonClient";

const DECLINE_REASONS = [
  "Insufficient Revenue",
  "Low Credit Score",
  "Time in Business",
  "High Existing Debt",
  "Incomplete Documentation",
] as const;

export default function SimulateForm() {
  const [businessName, setBusinessName] = React.useState("");
  const [monthlyRevenue, setMonthlyRevenue] = React.useState("");
  const [timeInBusiness, setTimeInBusiness] = React.useState("");
  const [creditScore, setCreditScore] = React.useState("");
  const [loanAmount, setLoanAmount] = React.useState("");
  const [declineReason, setDeclineReason] = React.useState<string>(
    DECLINE_REASONS[0]
  );
  const [industry, setIndustry] = React.useState("");
  const [existingDebt, setExistingDebt] = React.useState("");
  const [bankStatementMonths, setBankStatementMonths] = React.useState("");
  const [contactEmail, setContactEmail] = React.useState("");
  const [contactName, setContactName] = React.useState("");
  const [contactPhone, setContactPhone] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const [preview, setPreview] = React.useState<string | null>(null);
  const [applicantId, setApplicantId] = React.useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!businessName.trim()) {
      toast.error("Business name is required.");
      return;
    }
    setLoading(true);
    setPreview(null);
    setApplicantId(null);
    try {
      const res = await fetch("/api/webhook/decline", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          business_name: businessName.trim(),
          monthly_revenue: Number(monthlyRevenue) || 0,
          time_in_business: Number(timeInBusiness) || 0,
          credit_score: Number(creditScore) || 0,
          loan_amount: Number(loanAmount) || 0,
          decline_reason: declineReason,
          industry: industry.trim() || undefined,
          existing_debt:
            existingDebt.trim() === "" ? undefined : Number(existingDebt),
          bank_statement_months:
            bankStatementMonths.trim() === ""
              ? undefined
              : Number(bankStatementMonths),
          contact_email: contactEmail.trim() || undefined,
          contact_name: contactName.trim() || undefined,
        }),
      });
      const data = (await res.json()) as {
        error?: string;
        preview?: string;
        applicant_id?: string;
      };
      if (!res.ok) {
        throw new Error(data.error ?? "Request failed");
      }
      setPreview(data.preview ?? "");
      setApplicantId(data.applicant_id ?? null);
      toast.success("Recovery started.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-xl mx-auto">
      <div className="border border-[var(--brand-slate)] bg-white/90 rounded-2xl shadow-[0_2px_12px_rgba(15,31,61,0.06)] p-6">
        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[var(--brand-muted)] mb-1">
              Business Name
            </label>
            <input
              required
              className="w-full h-10 rounded-xl border border-[var(--brand-slate)] px-3 text-sm text-[var(--brand-navy)] bg-white"
              value={businessName}
              onChange={(e) => setBusinessName(e.target.value)}
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[var(--brand-muted)] mb-1">
                Monthly Revenue ($)
              </label>
              <input
                type="number"
                min={0}
                className="w-full h-10 rounded-xl border border-[var(--brand-slate)] px-3 text-sm"
                value={monthlyRevenue}
                onChange={(e) => setMonthlyRevenue(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[var(--brand-muted)] mb-1">
                Time in Business (months)
              </label>
              <input
                type="number"
                min={0}
                className="w-full h-10 rounded-xl border border-[var(--brand-slate)] px-3 text-sm"
                value={timeInBusiness}
                onChange={(e) => setTimeInBusiness(e.target.value)}
              />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[var(--brand-muted)] mb-1">
                Credit Score
              </label>
              <input
                type="number"
                min={0}
                max={850}
                className="w-full h-10 rounded-xl border border-[var(--brand-slate)] px-3 text-sm"
                value={creditScore}
                onChange={(e) => setCreditScore(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[var(--brand-muted)] mb-1">
                Loan Amount Requested ($)
              </label>
              <input
                type="number"
                min={0}
                className="w-full h-10 rounded-xl border border-[var(--brand-slate)] px-3 text-sm"
                value={loanAmount}
                onChange={(e) => setLoanAmount(e.target.value)}
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[var(--brand-muted)] mb-1">
              Primary Decline Reason
            </label>
            <select
              className="w-full h-10 rounded-xl border border-[var(--brand-slate)] px-3 text-sm text-[var(--brand-navy)] bg-white"
              value={declineReason}
              onChange={(e) => setDeclineReason(e.target.value)}
            >
              {DECLINE_REASONS.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[var(--brand-muted)] mb-1">
              Industry (optional)
            </label>
            <input
              className="w-full h-10 rounded-xl border border-[var(--brand-slate)] px-3 text-sm"
              value={industry}
              onChange={(e) => setIndustry(e.target.value)}
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[var(--brand-muted)] mb-1">
                Existing debt ($, optional)
              </label>
              <input
                type="number"
                min={0}
                className="w-full h-10 rounded-xl border border-[var(--brand-slate)] px-3 text-sm"
                value={existingDebt}
                onChange={(e) => setExistingDebt(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[var(--brand-muted)] mb-1">
                Bank statements (months on file, optional)
              </label>
              <input
                type="number"
                min={0}
                max={12}
                className="w-full h-10 rounded-xl border border-[var(--brand-slate)] px-3 text-sm"
                value={bankStatementMonths}
                onChange={(e) => setBankStatementMonths(e.target.value)}
              />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[var(--brand-muted)] mb-1">
                Contact email (optional)
              </label>
              <input
                type="email"
                className="w-full h-10 rounded-xl border border-[var(--brand-slate)] px-3 text-sm"
                value={contactEmail}
                onChange={(e) => setContactEmail(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[var(--brand-muted)] mb-1">
                Contact name (optional)
              </label>
              <input
                className="w-full h-10 rounded-xl border border-[var(--brand-slate)] px-3 text-sm"
                value={contactName}
                onChange={(e) => setContactName(e.target.value)}
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-[var(--brand-muted)] mb-1">
                Contact phone E.164 (optional, for Vapi outbound)
              </label>
              <input
                type="tel"
                autoComplete="tel"
                placeholder="+15551234567"
                className="w-full h-10 rounded-xl border border-[var(--brand-slate)] px-3 text-sm"
                value={contactPhone}
                onChange={(e) => setContactPhone(e.target.value)}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full h-12 rounded-xl bg-[var(--brand-coral)] text-white font-semibold text-sm hover:brightness-95 disabled:opacity-60 transition-[filter]"
          >
            {loading ? "Recovery agent is crafting your message…" : "Trigger Recovery Agent"}
          </button>
        </form>
      </div>

      {preview != null && (
        <div className="mt-8">
          <div className="text-xs font-semibold text-[var(--brand-muted)] mb-2">
            Message preview
          </div>
          <div className="flex justify-start">
            <div className="max-w-[95%] rounded-2xl rounded-tl-sm border border-[var(--brand-slate)] bg-white px-4 py-3 shadow-[0_2px_12px_rgba(15,31,61,0.06)]">
              <div className="flex items-center gap-2 mb-2">
                <div
                  className="h-7 w-7 rounded-full flex items-center justify-center font-display font-bold text-[var(--brand-cream)] text-xs"
                  style={{ background: "var(--brand-coral)" }}
                >
                  F
                </div>
                <span className="text-xs font-semibold text-[var(--brand-muted)]">
                  Fundwell Recovery
                </span>
              </div>
              <p className="text-sm text-[var(--brand-navy)] whitespace-pre-wrap leading-relaxed">
                {preview}
              </p>
            </div>
          </div>
          {applicantId && (
            <div className="mt-6 flex flex-col gap-3">
              <div className="rounded-2xl border border-[rgba(108,99,255,0.2)] bg-[rgba(108,99,255,0.04)] p-4">
                <p className="text-xs font-semibold text-[var(--brand-muted)] uppercase tracking-wide mb-2">
                  Qualify with Bethany (AI voice)
                </p>
                <p className="text-sm text-[var(--brand-muted)] mb-3">
                  Talk to Bethany live — she will ask about{" "}
                  <strong className="text-[var(--brand-navy)]">{businessName}</strong>&apos;s
                  revenue, credit, and time in business to assess lending eligibility.
                </p>
                <MayaVoiceButton
                  assistantOverrides={{
                    variableValues: {
                      business_name: businessName,
                      applicant_id: applicantId,
                    },
                  }}
                />
              </div>
              <p className="text-sm text-[var(--brand-muted)]">
                Recovery started —{" "}
                <a
                  href="/dashboard"
                  className="font-semibold text-[var(--brand-coral)] underline-offset-2 hover:underline"
                >
                  view in dashboard
                </a>
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
