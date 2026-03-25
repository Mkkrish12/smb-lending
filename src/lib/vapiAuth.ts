/**
 * Vapi Custom Credential: Bearer token or X-Vapi-Secret (legacy-style).
 * If no secret is set in env, verification is skipped (local demo only).
 */
export function isVapiServerAuthorized(req: Request): boolean {
  const secret =
    process.env.VAPI_WEBHOOK_SECRET?.trim() ||
    process.env.VAPI_TOOL_SECRET?.trim();
  if (!secret) return true;

  const auth = req.headers.get("authorization");
  if (auth === `Bearer ${secret}`) return true;
  if (req.headers.get("x-vapi-secret") === secret) return true;
  return false;
}

export function vapiConfiguredForCalls(): boolean {
  return Boolean(
    process.env.VAPI_API_KEY?.trim() &&
      process.env.VAPI_ASSISTANT_ID?.trim() &&
      process.env.VAPI_PHONE_NUMBER_ID?.trim()
  );
}
