"use client";

import Link from "next/link";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import * as React from "react";
import type { Applicant } from "@/lib/types";
import ReadinessScore from "./ReadinessScore";
import VapiCallButton from "@/components/applicant/VapiCallButton";
import { toast } from "sonner";

function initialsFromBusiness(businessName: string) {
  const parts = businessName
    .replace(/[^a-zA-Z0-9 ]/g, "")
    .split(" ")
    .map((p) => p.trim())
    .filter(Boolean);
  const first = parts[0]?.[0] ?? "F";
  const second = parts[1]?.[0] ?? parts[0]?.[1] ?? "W";
  return (first + second).toUpperCase();
}

function hashToHue(input: string) {
  let h = 0;
  for (let i = 0; i < input.length; i++) h = (h * 31 + input.charCodeAt(i)) % 360;
  return h;
}

const stageColors: Record<
  Applicant["stage"],
  { solid: string; rgb: string; text: string }
> = {
  declined: { solid: "var(--stage-new)", rgb: "108,99,255", text: "var(--brand-navy)" },
  nurture_30: { solid: "var(--stage-30)", rgb: "245,166,35", text: "var(--brand-navy)" },
  nurture_60: { solid: "var(--stage-60)", rgb: "255,107,74", text: "var(--brand-navy)" },
  ready: { solid: "var(--stage-ready)", rgb: "0,200,150", text: "var(--brand-navy)" },
  won: { solid: "var(--stage-won)", rgb: "15,31,61", text: "var(--brand-cream)" },
};

export default function ApplicantCard({
  applicant,
  index,
  enableLiveApi,
}: {
  applicant: Applicant;
  index: number;
  enableLiveApi?: boolean;
}) {
  const tag = stageColors[applicant.stage];
  const initials = initialsFromBusiness(applicant.business_name);
  const hue = hashToHue(applicant.business_name);
  const avatarBg = `hsl(${hue} 70% 48%)`;

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: applicant.id });

  const [nudgeLoading, setNudgeLoading] = React.useState(false);

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.7 : 1,
    animationDelay: `${index * 80}ms`,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className="card-enter select-none border border-[var(--brand-slate)] bg-white/90 rounded-[16px] p-4 shadow-[0_2px_12px_rgba(15,31,61,0.06)] hover:-translate-y-0.5 hover:shadow-[0_8px_22px_rgba(15,31,61,0.10)] transition-transform duration-200 cursor-grab"
      role="group"
      aria-label={`Applicant ${applicant.business_name}`}
    >
      <div className="flex items-center gap-3">
        <div
          className="h-10 w-10 rounded-full flex items-center justify-center font-display font-bold text-[var(--brand-cream)]"
          style={{ backgroundColor: avatarBg }}
        >
          {initials}
        </div>

        <div className="min-w-0">
          <div className="font-display font-bold text-[var(--brand-navy)] truncate">
            {applicant.business_name}
          </div>
        </div>
      </div>

      <div className="mt-3 flex items-center gap-2">
        <span
          className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium whitespace-nowrap"
          style={{
            backgroundColor: `rgba(${tag.rgb}, 0.14)`,
            color: "var(--brand-navy)",
          }}
        >
          {applicant.decline_reason}
        </span>
        <span className="ml-auto text-xs font-medium text-[var(--brand-muted)]">
          Day {applicant.daysInPipeline}
        </span>
      </div>

      <ReadinessScore readiness={applicant.readiness_score} />

      <div className="mt-4 flex gap-2">
        <Link
          href={`/applicants/${applicant.id}`}
          className="flex-1 inline-flex items-center justify-center h-9 rounded-xl border border-[var(--brand-slate)] bg-white text-sm font-semibold text-[var(--brand-navy)] hover:bg-[rgba(255,107,74,0.06)] transition-colors"
        >
          View
        </Link>

        <button
          type="button"
          disabled={nudgeLoading}
          className="flex-1 inline-flex items-center justify-center h-9 rounded-xl bg-[var(--brand-coral)] text-white text-sm font-semibold hover:brightness-95 transition-[filter] disabled:opacity-60"
          onClick={() => {
            if (!enableLiveApi) {
              toast.message("Connect Supabase to send nudges from the live API.");
              return;
            }
            setNudgeLoading(true);
            void fetch("/api/trigger/nudge", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ applicant_id: applicant.id }),
            })
              .then(async (res) => {
                const j = (await res.json().catch(() => ({}))) as {
                  error?: string;
                  preview?: string;
                };
                if (!res.ok) throw new Error(j.error ?? "Nudge failed");
                toast.success("Recovery message sent.");
              })
              .catch((e) => {
                toast.error(e instanceof Error ? e.message : "Nudge failed");
              })
              .finally(() => setNudgeLoading(false));
          }}
        >
          {nudgeLoading ? "Sending…" : "Send Nudge"}
        </button>
      </div>

      <div className="mt-2">
        <VapiCallButton
          applicantId={applicant.id}
          businessName={applicant.business_name}
          declineReason={applicant.decline_reason}
          monthlyRevenue={applicant.monthly_revenue}
          creditScore={applicant.credit_score}
          timeInBusiness={applicant.time_in_business}
          className="w-full inline-flex items-center gap-1.5 justify-center h-9 rounded-xl border border-[rgba(108,99,255,0.3)] bg-[rgba(108,99,255,0.08)] text-sm font-semibold text-[var(--brand-navy)] hover:bg-[rgba(108,99,255,0.14)] transition-colors"
        />
      </div>
    </div>
  );
}

