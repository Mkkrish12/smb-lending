export function fireN8nWebhook(payload: unknown): void {
  const url = process.env.N8N_WEBHOOK_URL;
  if (!url) return;
  void fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  }).catch(() => {
    /* ignore */
  });
}
