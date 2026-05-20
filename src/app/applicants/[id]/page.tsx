import Link from "next/link";
import { notFound } from "next/navigation";
import ApplicantContactPhonePanel from "@/components/applicant/ApplicantContactPhonePanel";
import ConversationFeed from "@/components/applicant/ConversationFeed";
import DeclineBreakdown from "@/components/applicant/DeclineBreakdown";
import ImprovementPlanSection from "@/components/applicant/ImprovementPlanSection";
import ReengageTimeline from "@/components/applicant/ReengageTimeline";
import {
  getApplicantByIdFromDb,
  listContactEvents,
  type ContactEventRow,
} from "@/lib/applicantQueries";
import { isSupabaseConfigured } from "@/lib/env";
import { getApplicantById } from "@/lib/seed";
import type { Applicant } from "@/lib/types";

export default async function ApplicantDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  let applicant: Applicant | null = null;
  let events: ContactEventRow[] = [];
  const live = isSupabaseConfigured();

  if (live) {
    try {
      const row = await getApplicantByIdFromDb(id);
      if (row) {
        applicant = row;
        events = await listContactEvents(id);
      }
    } catch {
      // Supabase unavailable or table missing — fall through to seed
    }
  }

  // Always fall back to seed data (covers demo IDs and Supabase-empty case)
  if (!applicant) {
    applicant = getApplicantById(id) ?? null;
  }

  if (!applicant) notFound();

  const industry = applicant.decline_details?.industry;

  return (
    <div>
      <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl font-bold tracking-tight">
            {applicant.business_name}
          </h1>
          <div className="mt-3 flex gap-2 flex-wrap">
            {industry ? (
              <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-semibold bg-[rgba(108,99,255,0.12)] text-[var(--brand-navy)]">
                {industry}
              </span>
            ) : null}
            <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-semibold bg-[rgba(232,228,221,0.7)] text-[var(--brand-muted)]">
              {applicant.decline_reason}
            </span>
            <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-semibold bg-[rgba(232,228,221,0.7)] text-[var(--brand-muted)]">
              Day {applicant.daysInPipeline}
            </span>
          </div>
        </div>
        <Link
          href="/dashboard"
          className="inline-flex items-center justify-center h-10 px-4 rounded-xl border border-[var(--brand-slate)] text-sm font-semibold hover:bg-[rgba(15,31,61,0.03)] transition-colors shrink-0"
        >
          Back to dashboard
        </Link>
      </div>

      <div className="mt-8 grid grid-cols-1 lg:grid-cols-5 gap-6">
        <div className="lg:col-span-3 space-y-0">
          <DeclineBreakdown applicant={applicant} />
          <ImprovementPlanSection applicant={applicant} />
          <ReengageTimeline applicant={applicant} events={events} />
        </div>
        <div className="lg:col-span-2 space-y-4">
          <ApplicantContactPhonePanel
            applicantId={applicant.id}
            businessName={applicant.business_name}
            contactName={applicant.contact_name}
            declineReason={applicant.decline_reason}
            monthlyRevenue={applicant.monthly_revenue}
            creditScore={applicant.credit_score}
            timeInBusiness={applicant.time_in_business}
            initialPhone={applicant.decline_details?.contact_phone}
            enableLiveApi={live}
          />
          <ConversationFeed
            applicantId={applicant.id}
            events={events}
            enableLiveApi={live}
          />
        </div>
      </div>
    </div>
  );
}
