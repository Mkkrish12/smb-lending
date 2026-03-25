const VAPI_BASE = "https://api.vapi.ai";

export type CreateOutboundCallParams = {
  assistantId: string;
  phoneNumberId: string;
  customerE164: string;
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

  const body: Record<string, unknown> = {
    assistantId: params.assistantId,
    phoneNumberId: params.phoneNumberId,
    customer: { number: params.customerE164 },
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
