"use client";

import * as React from "react";
import type { Applicant, ApplicantStage } from "@/lib/types";
import StatsBar from "./StatsBar";
import PipelineBoard from "./PipelineBoard";
import { toast } from "sonner";

type ApiApplicantsResponse = {
  applicants: Applicant[];
  source: "supabase" | "seed";
};

function isSameMonth(a: string | null | undefined) {
  if (!a) return false;
  const d = new Date(a);
  const now = new Date();
  return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth();
}

export default function DashboardClient() {
  const [applicants, setApplicants] = React.useState<Applicant[]>([]);
  const [source, setSource] = React.useState<"supabase" | "seed" | null>(null);
  const [loading, setLoading] = React.useState(true);

  const load = React.useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/applicants", { cache: "no-store" });
      const data = (await res.json()) as ApiApplicantsResponse & { error?: string };
      if (!res.ok) throw new Error(data.error ?? "Failed to load");
      setApplicants(data.applicants);
      setSource(data.source);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to load applicants");
      setApplicants([]);
      setSource(null);
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    void load();
  }, [load]);

  const persistStage = React.useCallback(
    async (id: string, stage: ApplicantStage) => {
      const res = await fetch(`/api/applicants/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ stage }),
      });
      if (!res.ok) {
        const j = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(j.error ?? "Could not save stage");
      }
    },
    []
  );

  const totalInPipeline = applicants.length;
  const readyToReapply = applicants.filter((a) => a.stage === "ready").length;
  const avgDaysToReadyVals = applicants
    .map((a) => a.readyInDays)
    .filter((n): n is number => typeof n === "number");
  const avgDaysToReady = avgDaysToReadyVals.length
    ? Math.round(avgDaysToReadyVals.reduce((s, v) => s + v, 0) / avgDaysToReadyVals.length)
    : 0;
  const refundedThisMonth = applicants.filter(
    (a) => a.stage === "won" && isSameMonth(a.refundedAt ?? undefined)
  ).length;

  return (
    <div>
      <div className="flex items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl font-bold tracking-tight">
            Fundwell Recovery
          </h1>
          <div className="mt-2 text-sm text-[var(--brand-muted)]">
            A warm, stage-by-stage pipeline for turning declines into funded wins.
          </div>
        </div>
        <div className="text-right">
          <div className="text-xs font-semibold text-[var(--brand-muted)]">
            {source === "supabase" ? "Live data" : "Demo data"}
          </div>
          <div className="mt-1 text-sm font-semibold text-[var(--brand-navy)]">
            {source === "supabase" ? "Supabase pipeline" : "Seeded pipeline view"}
          </div>
        </div>
      </div>

      <div className="mt-6">
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="h-24 rounded-2xl border border-[var(--brand-slate)] bg-white/50 animate-pulse"
              />
            ))}
          </div>
        ) : (
          <StatsBar
            stats={[
              {
                label: "Total in Pipeline",
                value: String(totalInPipeline),
                colorVar: "var(--brand-navy)",
              },
              {
                label: "Ready to Re-apply",
                value: String(readyToReapply),
                colorVar: "var(--brand-green)",
              },
              {
                label: "Avg. Days to Ready",
                value: String(avgDaysToReady),
                colorVar: "var(--brand-amber)",
              },
              {
                label: "Re-funded This Month",
                value: String(refundedThisMonth),
                colorVar: "var(--brand-coral)",
              },
            ]}
          />
        )}
      </div>

      <div className="mt-6">
        {loading ? (
          <div className="h-64 rounded-2xl border border-[var(--brand-slate)] bg-white/50 animate-pulse" />
        ) : (
          <PipelineBoard
            applicants={applicants}
            enableLiveApi={source === "supabase"}
            onPersistStage={source === "supabase" ? persistStage : undefined}
          />
        )}
      </div>
    </div>
  );
}
