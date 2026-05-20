"use client";

import * as React from "react";
import {
  DndContext,
  DragEndEvent,
  closestCorners,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  SortableContext,
  rectSortingStrategy,
} from "@dnd-kit/sortable";
import { useDroppable } from "@dnd-kit/core";
import type { Applicant, ApplicantStage } from "@/lib/types";
import ApplicantCard from "./ApplicantCard";
import { toast } from "sonner";

const stageMeta: Array<{
  stage: ApplicantStage;
  title: string;
  colorVar: string;
}> = [
  { stage: "new", title: "New", colorVar: "var(--stage-new)" },
  { stage: "needs_info", title: "Needs Info", colorVar: "var(--stage-new)" },
  { stage: "hold", title: "Hold", colorVar: "var(--stage-30)" },
  { stage: "declined", title: "Just Declined", colorVar: "var(--stage-new)" },
  { stage: "nurture_30", title: "30-Day Nurture", colorVar: "var(--stage-30)" },
  { stage: "nurture_60", title: "60-Day Check-in", colorVar: "var(--stage-60)" },
  { stage: "advanced", title: "Advanced", colorVar: "var(--stage-ready)" },
  { stage: "ready", title: "Ready to Re-apply", colorVar: "var(--stage-ready)" },
  { stage: "recovered", title: "Recovered", colorVar: "var(--stage-ready)" },
  { stage: "won", title: "Re-funded", colorVar: "var(--stage-won)" },
  { stage: "closed_lost", title: "Closed Lost", colorVar: "var(--stage-won)" },
];

function EmptyIllustration({ label }: { label: string }) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-8 gap-3">
      <svg width="76" height="76" viewBox="0 0 76 76" fill="none" aria-hidden="true">
        <path
          d="M18 50c10 8 30 8 40 0"
          stroke="rgba(15,31,61,0.35)"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d="M22 25c4-9 28-9 32 0 4 9-4 20-16 20S18 34 22 25Z"
          fill="rgba(245,166,35,0.12)"
          stroke="rgba(15,31,61,0.25)"
          strokeWidth="2"
        />
        <path
          d="M30 23h16"
          stroke="rgba(108,99,255,0.65)"
          strokeWidth="3"
          strokeLinecap="round"
        />
      </svg>
      <div className="font-body text-sm text-[var(--brand-muted)]">{label}</div>
    </div>
  );
}

function Column({
  stage,
  title,
  colorVar,
  items,
  children,
}: {
  stage: ApplicantStage;
  title: string;
  colorVar: string;
  items: string[];
  children: React.ReactNode;
}) {
  const columnId = `column-${stage}`;
  const { isOver, setNodeRef } = useDroppable({ id: columnId });

  return (
    <section
      ref={setNodeRef}
      className="w-[280px] min-w-[240px] max-w-[300px] shrink-0 flex flex-col border border-[var(--brand-slate)] rounded-2xl bg-white/70"
      style={{
        height: "100%",
        boxShadow: "0 2px 12px rgba(15,31,61,0.04)",
        outline: isOver ? `2px solid ${colorVar}` : "none",
        outlineOffset: "-2px",
        transition: "outline-color 120ms ease",
      }}
      aria-label={`${title} column`}
    >
      {/* Fixed column header */}
      <header className="p-4 flex items-start gap-3 shrink-0 border-b border-[var(--brand-slate)]">
        <div
          className="h-3.5 w-3.5 rounded-full mt-1 shrink-0"
          style={{ backgroundColor: colorVar }}
        />
        <div className="min-w-0 flex-1">
          <div className="font-display font-bold text-[var(--brand-navy)] leading-tight truncate">
            {title}
          </div>
          <div className="mt-1.5 inline-flex items-center rounded-full bg-[rgba(232,228,221,0.7)] px-2 py-0.5 text-xs font-semibold text-[var(--brand-muted)]">
            {items.length}
          </div>
        </div>
      </header>

      {/* Scrollable card area */}
      <div className="pipeline-column-scroll flex-1 overflow-y-auto px-3 py-3">
        {items.length === 0 ? (
          <EmptyIllustration label="No applicants here yet" />
        ) : (
          <div className="flex flex-col gap-3">{children}</div>
        )}
      </div>

      {/* Fixed footer */}
      <div className="px-3 pb-3 pt-2 shrink-0 border-t border-[var(--brand-slate)]">
        <button
          type="button"
          onClick={() => toast.message(`Add manually to ${title} (demo).`)}
          className="w-full h-9 rounded-xl border border-[var(--brand-slate)] text-xs font-semibold text-[var(--brand-navy)] hover:bg-[rgba(15,31,61,0.03)] transition-colors"
        >
          Add manually
        </button>
      </div>
    </section>
  );
}

export default function PipelineBoard({
  applicants,
  onPersistStage,
  enableLiveApi,
}: {
  applicants: Applicant[];
  onPersistStage?: (id: string, stage: ApplicantStage) => Promise<void>;
  enableLiveApi?: boolean;
}) {
  const [items, setItems] = React.useState<Applicant[]>(applicants);

  React.useEffect(() => {
    setItems(applicants);
  }, [applicants]);

  function handleDelete(id: string) {
    setItems((prev) => prev.filter((a) => a.id !== id));
  }

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 6 },
    })
  );

  function getStageForApplicantId(applicantId: string): ApplicantStage | null {
    return items.find((a) => a.id === applicantId)?.stage ?? null;
  }

  function stageFromOverId(overId: unknown): ApplicantStage | null {
    if (typeof overId !== "string") return null;
    if (overId.startsWith("column-")) {
      const stage = overId.replace("column-", "") as ApplicantStage;
      return stageMeta.some((m) => m.stage === stage) ? stage : null;
    }
    return getStageForApplicantId(overId);
  }

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over) return;
    if (active.id === over.id) return;

    const activeId = String(active.id);
    const destStage = stageFromOverId(over.id);
    if (!destStage) return;

    const srcStage = getStageForApplicantId(activeId);
    if (!srcStage || srcStage === destStage) return;

    setItems((prev) => {
      const next = prev.map((a) =>
        a.id === activeId ? { ...a, stage: destStage } : a
      );
      if (enableLiveApi && onPersistStage) {
        void onPersistStage(activeId, destStage).catch(() => {
          setItems(prev);
          toast.error("Could not save stage. Try again.");
        });
      }
      return next;
    });
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragEnd={handleDragEnd}
    >
      <div
        className="flex gap-3 overflow-x-auto"
        style={{ height: "calc(100vh - 260px)", minHeight: 420 }}
      >
        {stageMeta.map((col) => {
          const colItems = items
            .filter((a) => a.stage === col.stage)
            .sort((a, b) => b.daysInPipeline - a.daysInPipeline);
          return (
            <Column
              key={col.stage}
              stage={col.stage}
              title={col.title}
              colorVar={col.colorVar}
              items={colItems.map((a) => a.id)}
            >
              <SortableContext
                items={colItems.map((a) => a.id)}
                strategy={rectSortingStrategy}
              >
                {colItems.map((a, idx) => (
                  <ApplicantCard
                    key={a.id}
                    applicant={a}
                    index={idx}
                    enableLiveApi={enableLiveApi}
                    onDelete={handleDelete}
                  />
                ))}
              </SortableContext>
            </Column>
          );
        })}
      </div>
    </DndContext>
  );
}

