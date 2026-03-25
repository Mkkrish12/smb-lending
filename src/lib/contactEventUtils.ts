import type { ContactEventRow } from "./applicantQueries";

export function getFullMessageFromEvent(ev: ContactEventRow): string {
  const meta = ev.metadata;
  if (meta && typeof meta === "object" && "full_message" in meta) {
    const fm = (meta as { full_message?: unknown }).full_message;
    if (typeof fm === "string" && fm.length > 0) return fm;
  }
  return ev.message_preview ?? "";
}
