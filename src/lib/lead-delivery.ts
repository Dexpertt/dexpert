import "server-only";

export type Lead = {
  source: string;
  data: Record<string, unknown>;
  page?: string;
  receivedAt: string;
  userAgent?: string;
  referer?: string;
};

const TIMEOUT_MS = 8000;

async function sendToWebhook(url: string, lead: Lead) {
  const res = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(process.env.CRM_WEBHOOK_SECRET ? { "X-Webhook-Secret": process.env.CRM_WEBHOOK_SECRET } : {}),
    },
    body: JSON.stringify(lead),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!res.ok) throw new Error(`CRM webhook responded ${res.status}`);
}

function formatValue(value: unknown) {
  return value !== null && typeof value === "object" ? JSON.stringify(value) : String(value);
}

async function sendEmail(apiKey: string, to: string, lead: Lead) {
  const { data } = lead;
  const who = [data.name, data.phone, data.email].find((v) => typeof v === "string" && v.trim());
  const lines = Object.entries(data)
    .filter(([, v]) => v !== undefined && v !== null && v !== "")
    .map(([k, v]) => `${k}: ${formatValue(v)}`);
  const text = [...lines, "", `Form: ${lead.source}`, `Page: ${lead.page ?? "unknown"}`, `Received: ${lead.receivedAt}`].join("\n");
  const replyTo = typeof data.email === "string" && /^[^\s@<>,]+@[^\s@<>,]+\.[^\s@<>,]+$/.test(data.email) ? data.email : undefined;

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
    body: JSON.stringify({
      from: process.env.LEAD_EMAIL_FROM || "D Expert Leads <onboarding@resend.dev>",
      to: [to],
      subject: `New lead: ${String(who ?? lead.source).replace(/\s+/g, " ").slice(0, 100)}`,
      text,
      ...(replyTo ? { reply_to: replyTo } : {}),
    }),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!res.ok) throw new Error(`Email API responded ${res.status}`);
}

/** Sends a lead to every configured channel. Returns true when at least one accepted it. */
export async function deliverLead(lead: Lead): Promise<boolean> {
  const { CRM_WEBHOOK_URL, RESEND_API_KEY, LEAD_EMAIL_TO } = process.env;
  const jobs: Promise<void>[] = [];
  if (CRM_WEBHOOK_URL) jobs.push(sendToWebhook(CRM_WEBHOOK_URL, lead));
  if (RESEND_API_KEY && LEAD_EMAIL_TO) jobs.push(sendEmail(RESEND_API_KEY, LEAD_EMAIL_TO, lead));

  if (jobs.length === 0) {
    console.error("[lead] No delivery channel configured; lead not delivered:", lead.source);
    return false;
  }
  const results = await Promise.allSettled(jobs);
  for (const r of results) {
    if (r.status === "rejected") console.error("[lead] Delivery failed:", r.reason instanceof Error ? r.reason.message : r.reason);
  }
  return results.some((r) => r.status === "fulfilled");
}
