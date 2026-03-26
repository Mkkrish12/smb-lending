import { listApplicantsFromDb } from "@/lib/applicantQueries";
import { getSeedApplicants } from "@/lib/seed";
import { isSupabaseConfigured } from "@/lib/env";
import ApplicantTable from "@/components/applicants/ApplicantTable";
import Link from "next/link";

export default async function ApplicantsPage() {
  let applicants = getSeedApplicants();

  if (isSupabaseConfigured()) {
    try {
      const fromDb = await listApplicantsFromDb();
      if (fromDb && fromDb.length > 0) applicants = fromDb;
    } catch {
      // fall through to seed
    }
  }

  const avgReadiness = applicants.length
    ? Math.round(applicants.reduce((s, a) => s + a.readiness_score, 0) / applicants.length)
    : 0;
  const readyCount = applicants.filter((a) => a.stage === "ready" || a.stage === "won").length;

  return (
    <div>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div>
          <h1 className="font-display text-4xl font-bold tracking-tight text-[var(--brand-navy)]">
            All Applicants
          </h1>
          <p className="mt-1 text-sm text-[var(--brand-muted)]">
            Every lead in your recovery pipeline — search, filter and open any profile.
          </p>
        </div>
        <Link
          href="/simulate"
          className="inline-flex items-center gap-2 h-10 px-5 rounded-xl bg-[var(--brand-coral)] text-white text-sm font-semibold hover:brightness-95 transition-[filter] shrink-0"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
            <path d="M12 5v14M5 12h14" />
          </svg>
          Add lead
        </Link>
      </div>

      {/* Stats strip */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        <div className="rounded-2xl border border-[var(--brand-slate)] bg-white/90 p-4 shadow-[0_2px_12px_rgba(15,31,61,0.04)]">
          <div className="text-xs font-semibold text-[var(--brand-muted)] uppercase tracking-wide">Total Leads</div>
          <div className="mt-1 font-display text-3xl font-bold text-[var(--brand-navy)]">{applicants.length}</div>
        </div>
        <div className="rounded-2xl border border-[var(--brand-slate)] bg-white/90 p-4 shadow-[0_2px_12px_rgba(15,31,61,0.04)]">
          <div className="text-xs font-semibold text-[var(--brand-muted)] uppercase tracking-wide">Avg. Readiness</div>
          <div className="mt-1 font-display text-3xl font-bold text-[var(--brand-navy)]">{avgReadiness}%</div>
        </div>
        <div className="rounded-2xl border border-[var(--brand-slate)] bg-white/90 p-4 shadow-[0_2px_12px_rgba(15,31,61,0.04)]">
          <div className="text-xs font-semibold text-[var(--brand-muted)] uppercase tracking-wide">Ready / Won</div>
          <div className="mt-1 font-display text-3xl font-bold text-[var(--brand-navy)]">{readyCount}</div>
        </div>
      </div>

      <ApplicantTable applicants={applicants} />
    </div>
  );
}
