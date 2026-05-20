const VAPI_BASE = "https://api.vapi.ai";

export type ApplicantContext = {
  contact_name: string;
  business_name: string;
  decline_reason: string;
  monthly_revenue: string;
  loan_amount: string;
  time_in_business: string;
  existing_debt: string;
  credit_score: string;
  risk_score: string;
  risk_tier: string;
  improvement_plan: string;
};

export type CreateOutboundCallParams = {
  assistantId: string;
  phoneNumberId: string;
  customerE164: string;
  context: ApplicantContext;
  metadata?: Record<string, string>;
};

export type CreateOutboundCallResult = {
  id: string;
  status?: string;
  raw: unknown;
};

export async function createOutboundCall(
  params: CreateOutboundCallParams
): Promise<CreateOutboundCallResult> {
  const key = process.env.VAPI_API_KEY?.trim();
  if (!key) throw new Error("VAPI_API_KEY is not set");

  const { context } = params;

  // Build the dynamic system prompt injection
  const contextBlock = `
---
# THIS CALL — APPLICANT CONTEXT

You are calling ${context.contact_name} about their application for ${context.business_name}.

**Why they were declined:**
${context.decline_reason}

**Their financials at time of application:**
- Monthly revenue: ${context.monthly_revenue}
- Loan requested: ${context.loan_amount}
- Time in business: ${context.time_in_business}
- Existing debt: ${context.existing_debt}
- Credit score: ${context.credit_score}
- Risk score: ${context.risk_score} / 100 (Tier ${context.risk_tier})

**Their 90-day improvement plan:**
${context.improvement_plan}

Use this information throughout the call. Reference their business name naturally. 
When explaining why they were declined, use the specific reasons above in plain English.
When giving them their improvement plan, use the specific points listed above.
Your goal is to leave ${context.contact_name} with a clear, specific 90-day plan 
and confidence that Lemuria wants to help them qualify — not just reject them.
---
`;

  const body: Record<string, unknown> = {
    assistantId: params.assistantId,
    phoneNumberId: params.phoneNumberId,
    customer: {
      number: params.customerE164,
      name: context.contact_name,
    },
    assistantOverrides: {
      variableValues: {
        contact_name: context.contact_name,
        business_name: context.business_name,
        decline_reason: context.decline_reason,
        monthly_revenue: context.monthly_revenue,
        loan_amount: context.loan_amount,
        time_in_business: context.time_in_business,
        existing_debt: context.existing_debt,
        credit_score: context.credit_score,
        risk_score: context.risk_score,
        risk_tier: context.risk_tier,
        improvement_plan: context.improvement_plan,
      },
      systemPrompt: contextBlock,
    },
  };

  if (params.metadata && Object.keys(params.metadata).length > 0) {
    body.metadata = params.metadata;
  }

  const res = await fetch(`${VAPI_BASE}/call`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });

  const raw = (await res.json().catch(() => ({}))) as Record<string, unknown>;
  if (!res.ok) {
    const msg =
      typeof raw.message === "string"
        ? raw.message
        : JSON.stringify(raw) || res.statusText;
    throw new Error(`Vapi call failed (${res.status}): ${msg}`);
  }

  const id = typeof raw.id === "string" ? raw.id : "";
  if (!id) throw new Error("Vapi did not return call id");
  return {
    id,
    status: typeof raw.status === "string" ? raw.status : undefined,
    raw,
  };
}
