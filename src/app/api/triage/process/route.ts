import { NextResponse } from "next/server";
import { callRecoveryModelJson } from "@/lib/llm";
import { getSupabaseAdmin } from "@/lib/supabaseAdmin";
import { deriveDeclineTargets } from "@/lib/lemuriaCriteria";
import { calculateTriageScore } from "@/lib/triageScore";
import type { ApplicantStage, DeclineDetailsStored } from "@/lib/types";

type TriageBody = {
  // Structured form fields
  owner_name?: string;
  business_name?: string;
  email?: string;
  monthly_revenue?: number;
  loan_amount?: number;
  time_in_business_months?: number;
  existing_debt?: number;
  credit_score?: number;
  loan_purpose?: string;
  // Raw email path
  raw_email?: string;
};

type ExtractedField = {
  value: string | number | null;
  confidence: number;
};

type AiModelResult = {
  extracted_fields?: Record<string, ExtractedField>;
  reasoning?: string;
  next_action?: string;
  // AI score fields — we keep them for reference but override with our formula
  risk_score?: number;
  risk_tier?: string;
  recommendation?: "ADVANCE" | "HOLD" | "DECLINE" | "NEEDS_INFO";
};

const TRIAGE_SYSTEM_PROMPT =
  "You are a loan triage AI for Lemuria, an SMB lender. Analyse the application data and return a structured risk assessment. Provide a reasoning explanation and recommended next action. Return only valid JSON.";

const EMAIL_SYSTEM_PROMPT =
  "You are a loan triage AI for Lemuria, an SMB lender. You will receive a raw email from a loan applicant. Extract all available information. If a field is not mentioned in the email, set its value to null and confidence to 0. Provide reasoning and next action. Return only valid JSON.";

function parseNum(v: unknown): number {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
}

function nowPlusHourIso(): string {
  return new Date(Date.now() + 60 * 60 * 1000).toISOString();
}

function mapRecommendationToStage(rec: "ADVANCE" | "HOLD" | "DECLINE" | "NEEDS_INFO"): ApplicantStage {
  if (rec === "ADVANCE") return "advanced";
  if (rec === "NEEDS_INFO") return "needs_info";
  if (rec === "HOLD") return "hold";
  return "declined";
}

type NormalizedFields = {
  owner_name: string;
  business_name: string;
  email: string;
  monthly_revenue: number;
  loan_amount: number;
  time_in_business_months: number;
  existing_debt: number;
  credit_score: number;
  loan_purpose: string;
};

function buildFallbackExtracted(body: NormalizedFields): Record<string, ExtractedField> {
  return {
    owner_name: { value: body.owner_name || null, confidence: body.owner_name ? 0.97 : 0 },
    business_name: { value: body.business_name || null, confidence: body.business_name ? 0.98 : 0 },
    industry: { value: "Unknown", confidence: 0.4 },
    monthly_revenue: { value: body.monthly_revenue || null, confidence: body.monthly_revenue ? 0.95 : 0 },
    loan_requested: { value: body.loan_amount || null, confidence: body.loan_amount ? 0.95 : 0 },
    time_in_business: {
      value: body.time_in_business_months ? `${body.time_in_business_months} months` : null,
      confidence: body.time_in_business_months ? 0.95 : 0,
    },
    existing_debt: { value: body.existing_debt ? String(body.existing_debt) : null, confidence: body.existing_debt ? 0.82 : 0 },
    credit_score: { value: body.credit_score || null, confidence: body.credit_score ? 0.9 : 0 },
    loan_purpose: { value: body.loan_purpose || null, confidence: body.loan_purpose ? 0.85 : 0 },
  };
}

// ─── Structured form path ────────────────────────────────────────────────────

async function handleStructured(body: TriageBody): Promise<{
  normalized: NormalizedFields;
  extracted_fields: Record<string, ExtractedField>;
  reasoning: string;
  next_action: string;
  eligible: boolean;
  eligibility_reason: string | null;
}> {
  const owner_name = String(body.owner_name ?? "").trim();
  const business_name = String(body.business_name ?? "").trim();
  const email = String(body.email ?? "").trim();
  const monthly_revenue = parseNum(body.monthly_revenue);
  const loan_amount = parseNum(body.loan_amount);
  const time_in_business_months = parseNum(body.time_in_business_months);
  const existing_debt = parseNum(body.existing_debt);
  const credit_score = parseNum(body.credit_score);
  const loan_purpose = String(body.loan_purpose ?? "").trim();

  const normalized: NormalizedFields = {
    owner_name, business_name, email, monthly_revenue,
    loan_amount, time_in_business_months, existing_debt,
    credit_score, loan_purpose,
  };

  let eligible = true;
  let eligibility_reason: string | null = null;
  if (time_in_business_months < 12) {
    eligible = false; eligibility_reason = "Under 12 months in business";
  } else if (loan_amount > monthly_revenue * 10) {
    eligible = false; eligibility_reason = "Loan amount exceeds 10x monthly revenue";
  } else if (credit_score < 500) {
    eligible = false; eligibility_reason = "Credit score below minimum threshold";
  }

  let extracted_fields = buildFallbackExtracted(normalized);
  let reasoning = eligibility_reason ?? "Pending triage review";
  let next_action = eligible
    ? "Move to underwriting and request statements."
    : "Queue Bethany call and share recovery path.";

  if (eligible) {
    try {
      const raw = await callRecoveryModelJson(TRIAGE_SYSTEM_PROMPT, JSON.stringify(normalized));
      const parsed = JSON.parse(raw) as AiModelResult;
      if (parsed.extracted_fields) extracted_fields = parsed.extracted_fields;
      if (parsed.reasoning) reasoning = parsed.reasoning;
      if (parsed.next_action) next_action = parsed.next_action;
    } catch {
      // keep fallback values
    }
  }

  return { normalized, extracted_fields, reasoning, next_action, eligible, eligibility_reason };
}

// ─── Raw email path ───────────────────────────────────────────────────────────

async function handleRawEmail(raw_email: string): Promise<{
  normalized: NormalizedFields;
  extracted_fields: Record<string, ExtractedField>;
  reasoning: string;
  next_action: string;
  eligible: boolean;
  eligibility_reason: string | null;
}> {
  const userPrompt = `Here is the loan application email. Extract all fields and assess risk.\n\n---EMAIL START---\n${raw_email}\n---EMAIL END---\n\nReturn this exact JSON structure: { "extracted_fields": { "owner_name": { "value": string|null, "confidence": number }, "business_name": { "value": string|null, "confidence": number }, "email": { "value": string|null, "confidence": number }, "industry": { "value": string|null, "confidence": number }, "monthly_revenue": { "value": number|null, "confidence": number }, "loan_requested": { "value": number|null, "confidence": number }, "time_in_business": { "value": string|null, "confidence": number }, "existing_debt": { "value": string|null, "confidence": number }, "credit_score": { "value": number|null, "confidence": number }, "loan_purpose": { "value": string|null, "confidence": number }, "phone": { "value": string|null, "confidence": number } }, "reasoning": string, "next_action": string }`;

  let extracted_fields: Record<string, ExtractedField> = {};
  let reasoning = "Could not parse email — manual review required.";
  let next_action = "Send follow-up for missing fields.";

  try {
    const raw = await callRecoveryModelJson(EMAIL_SYSTEM_PROMPT, userPrompt);
    const parsed = JSON.parse(raw) as AiModelResult;
    if (parsed.extracted_fields) extracted_fields = parsed.extracted_fields;
    if (parsed.reasoning) reasoning = parsed.reasoning;
    if (parsed.next_action) next_action = parsed.next_action;
  } catch {
    // keep fallback values
  }

  const ef = extracted_fields;
  const monthly_revenue = parseNum(ef.monthly_revenue?.value);
  const loan_amount = parseNum(ef.loan_requested?.value);
  const credit_score = parseNum(ef.credit_score?.value);

  const tibStr = String(ef.time_in_business?.value ?? "");
  let time_in_business_months = 0;
  const yearMatch = tibStr.match(/(\d+(?:\.\d+)?)\s*year/i);
  const monthMatch = tibStr.match(/(\d+)\s*month/i);
  if (yearMatch) time_in_business_months = Math.round(parseFloat(yearMatch[1]) * 12);
  else if (monthMatch) time_in_business_months = parseInt(monthMatch[1], 10);

  const normalized: NormalizedFields = {
    owner_name: String(ef.owner_name?.value ?? ""),
    business_name: String(ef.business_name?.value ?? ""),
    email: String(ef.email?.value ?? ""),
    monthly_revenue,
    loan_amount,
    time_in_business_months,
    existing_debt: parseNum(
      typeof ef.existing_debt?.value === "string"
        ? ef.existing_debt.value.replace(/[^0-9.]/g, "")
        : ef.existing_debt?.value,
    ),
    credit_score,
    loan_purpose: String(ef.loan_purpose?.value ?? ""),
  };

  // Revenue confidence = 0 → NEEDS_INFO (handled by calculateTriageScore)
  if ((ef.monthly_revenue?.confidence ?? 0) === 0) {
    normalized.monthly_revenue = 0;
  }

  let eligible = true;
  let eligibility_reason: string | null = null;
  if (time_in_business_months > 0 && time_in_business_months < 12) {
    eligible = false; eligibility_reason = "Under 12 months in business";
  } else if (monthly_revenue > 0 && loan_amount > monthly_revenue * 10) {
    eligible = false; eligibility_reason = "Loan amount exceeds 10x monthly revenue";
  } else if (credit_score > 0 && credit_score < 500) {
    eligible = false; eligibility_reason = "Credit score below minimum threshold";
  }

  if (!eligible) {
    reasoning = eligibility_reason ?? reasoning;
    next_action = "Queue Bethany call and share recovery path.";
  }

  return { normalized, extracted_fields, reasoning, next_action, eligible, eligibility_reason };
}

// ─── Shared handler ───────────────────────────────────────────────────────────

export async function POST(req: Request) {
  let body: TriageBody & { raw_email?: string };
  try {
    body = (await req.json()) as TriageBody & { raw_email?: string };
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const isEmailPath = typeof body.raw_email === "string" && body.raw_email.trim().length > 0;

  if (!isEmailPath) {
    const owner_name = String(body.owner_name ?? "").trim();
    const business_name = String(body.business_name ?? "").trim();
    const email_val = String(body.email ?? "").trim();
    const monthly_revenue = parseNum(body.monthly_revenue);
    const loan_amount = parseNum(body.loan_amount);
    const time_in_business_months = parseNum(body.time_in_business_months);
    const credit_score = parseNum(body.credit_score);
    if (!owner_name || !business_name || !email_val || !monthly_revenue || !loan_amount || !time_in_business_months || !credit_score) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }
  }

  const { normalized, extracted_fields, reasoning, next_action, eligible, eligibility_reason } = isEmailPath
    ? await handleRawEmail(body.raw_email!.trim())
    : await handleStructured(body);

  // ── Deterministic scoring (always authoritative) ──────────────────────────
  const scored = calculateTriageScore({
    credit_score: normalized.credit_score || null,
    time_in_business_months: normalized.time_in_business_months || null,
    monthly_revenue: normalized.monthly_revenue || null,
    loan_amount: normalized.loan_amount || null,
    existing_debt: normalized.existing_debt || null,
  });

  // Eligibility hard-overrides the scoring recommendation
  const recommendation = !eligible ? "DECLINE" : scored.recommendation;
  const risk_score = scored.score;
  const risk_tier = scored.tier;
  const score_breakdown = scored.breakdown;

  // ── Supabase write ────────────────────────────────────────────────────────
  const supa = getSupabaseAdmin();
  if (!supa) {
    return NextResponse.json({ error: "Supabase is not configured." }, { status: 503 });
  }

  const stage = mapRecommendationToStage(recommendation);
  const nextContact = stage === "declined" || stage === "hold" ? nowPlusHourIso() : null;
  const targets = deriveDeclineTargets("Pending triage review", {
    monthly_revenue: normalized.monthly_revenue || null,
    time_in_business: normalized.time_in_business_months || null,
    credit_score: normalized.credit_score || null,
  });
  const details: DeclineDetailsStored = { ...targets, existing_debt: normalized.existing_debt || undefined };

  const { data: created, error: insertError } = await supa
    .from("declined_applicants")
    .insert({
      business_name: normalized.business_name || "Unknown",
      contact_name: normalized.owner_name || null,
      contact_email: normalized.email || null,
      monthly_revenue: normalized.monthly_revenue || null,
      time_in_business: normalized.time_in_business_months || null,
      credit_score: normalized.credit_score || null,
      loan_amount: normalized.loan_amount || null,
      decline_reason: reasoning || "Pending triage review",
      decline_details: details,
      stage,
      readiness_score: Math.max(0, Math.min(100, risk_score)),
      last_contact_at: new Date().toISOString(),
      next_contact_at: nextContact,
      notes: normalized.loan_purpose || null,
    })
    .select("id")
    .single();

  if (insertError || !created) {
    return NextResponse.json({ error: insertError?.message ?? "Failed to create applicant" }, { status: 500 });
  }

  const applicant_id = created.id as string;

  await supa.from("contact_events").insert({
    applicant_id,
    event_type: "agent_message",
    message_preview: `Triage complete · ${recommendation}`,
    metadata: {
      triage: true,
      source: isEmailPath ? "email" : "form",
      eligibility: { eligible, reason: eligibility_reason },
      score: { risk_score, risk_tier, breakdown: score_breakdown },
      recommendation,
      next_action,
    },
  });

  return NextResponse.json({
    success: true,
    applicant_id,
    source: isEmailPath ? "email" : "form",
    eligibility: { eligible, reason: eligibility_reason },
    extracted_fields,
    risk_score,
    risk_tier,
    score_breakdown,
    recommendation,
    reasoning,
    next_action,
    stage,
  });
}
