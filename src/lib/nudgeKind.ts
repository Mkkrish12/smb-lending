import type { ApplicantStage } from "./types";
import type { RecoveryNudgeKind } from "./agent/types";

export function mapStageToNudgeKind(stage: ApplicantStage): RecoveryNudgeKind {
  switch (stage) {
    case "new":
      return "decline_day0";
    case "advanced":
      return "ready_cta";
    case "needs_info":
      return "nurture_30";
    case "hold":
      return "nurture_60";
    case "declined":
      return "nurture_30";
    case "nurture_30":
      return "nurture_30";
    case "nurture_60":
      return "nurture_60";
    case "ready":
      return "ready_cta";
    case "recovered":
      return "won_congrats";
    case "won":
      return "won_congrats";
    case "closed_lost":
      return "nurture_60";
    default:
      return "nurture_30";
  }
}

/**
 * Plan-aligned: combine pipeline stage, prior agent touches, scheduled next_contact_at,
 * and days in pipeline to pick tone (Day 0 vs 30 vs 60 vs ready vs won).
 */
export function resolveRecoveryNudgeKind(input: {
  stage: ApplicantStage;
  newStage: ApplicantStage;
  agentMessageCount: number;
  nextContactAt: string | null | undefined;
  daysInPipeline: number;
}): RecoveryNudgeKind {
  const { stage, newStage, agentMessageCount, nextContactAt, daysInPipeline } =
    input;

  if (newStage === "won" || stage === "won" || newStage === "recovered" || stage === "recovered") return "won_congrats";
  if (newStage === "ready" || stage === "ready" || newStage === "advanced" || stage === "advanced") return "ready_cta";

  const nextDue =
    nextContactAt != null && nextContactAt !== ""
      ? new Date(nextContactAt).getTime() <= Date.now()
      : false;

  if (stage === "new" || stage === "declined") {
    if (agentMessageCount === 0) return "decline_day0";
    if (nextDue || daysInPipeline >= 30) return "nurture_30";
    return "nurture_30";
  }

  if (stage === "needs_info" || stage === "nurture_30") {
    if (daysInPipeline >= 60 || agentMessageCount >= 3) return "nurture_60";
    if (nextDue) return "nurture_30";
    return "nurture_30";
  }

  if (stage === "hold" || stage === "nurture_60" || stage === "closed_lost") {
    return "nurture_60";
  }

  return mapStageToNudgeKind(stage);
}
