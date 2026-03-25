import type { EligibilityInput } from "./eligibility";

function pickFields(o: Record<string, unknown>): EligibilityInput | null {
  const hasAny =
    o.monthly_revenue != null ||
    o.credit_score != null ||
    o.time_in_business != null ||
    o.decline_reason != null;
  if (!hasAny) return null;
  return {
    monthly_revenue:
      o.monthly_revenue != null ? Number(o.monthly_revenue) : undefined,
    credit_score: o.credit_score != null ? Number(o.credit_score) : undefined,
    time_in_business:
      o.time_in_business != null ? Number(o.time_in_business) : undefined,
    decline_reason:
      o.decline_reason != null ? String(o.decline_reason) : undefined,
    existing_debt:
      o.existing_debt != null ? Number(o.existing_debt) : undefined,
  };
}

function parseArgsString(s: string): Record<string, unknown> | null {
  try {
    const v = JSON.parse(s) as unknown;
    return v && typeof v === "object" ? (v as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

function walkApplicantId(obj: unknown, depth: number): string | null {
  if (depth > 10 || obj == null || typeof obj !== "object") return null;
  const o = obj as Record<string, unknown>;
  const v = o.applicant_id;
  if (typeof v === "string" && v.trim()) return v.trim();
  for (const k of Object.keys(o)) {
    const found = walkApplicantId(o[k], depth + 1);
    if (found) return found;
  }
  return null;
}

export function parseApplicantIdFromVapiBody(body: unknown): string | null {
  return walkApplicantId(body, 0);
}

/**
 * Vapi may send tool payloads in several shapes; normalize to EligibilityInput.
 */
export function parseEligibilityFromVapiBody(body: unknown): EligibilityInput | null {
  if (!body || typeof body !== "object") return null;
  const root = body as Record<string, unknown>;

  const top = pickFields(root);
  if (top) return top;

  const args = root.arguments;
  if (typeof args === "string") {
    const o = parseArgsString(args);
    if (o) {
      const p = pickFields(o);
      if (p) return p;
    }
  }
  if (args && typeof args === "object") {
    const p = pickFields(args as Record<string, unknown>);
    if (p) return p;
  }

  const fn = root.function;
  if (fn && typeof fn === "object") {
    const f = fn as Record<string, unknown>;
    if (typeof f.arguments === "string") {
      const o = parseArgsString(f.arguments);
      if (o) {
        const p = pickFields(o);
        if (p) return p;
      }
    }
  }

  const message = root.message;
  if (message && typeof message === "object") {
    const m = message as Record<string, unknown>;
    const list = (m.toolCallList ?? m.toolCalls ?? m.toolWithToolCallList) as
      | unknown[]
      | undefined;
    if (Array.isArray(list) && list[0] && typeof list[0] === "object") {
      const tc = list[0] as Record<string, unknown>;
      const inner = tc.function;
      if (inner && typeof inner === "object") {
        const fn2 = inner as Record<string, unknown>;
        if (typeof fn2.arguments === "string") {
          const o = parseArgsString(fn2.arguments);
          if (o) {
            const p = pickFields(o);
            if (p) return p;
          }
        }
      }
    }
  }

  return null;
}
