/** Reports a submitted lead form to Google Ads. No-op until the Google Ads ID and label are set. */
export function trackLeadConversion() {
  const id = process.env.NEXT_PUBLIC_GOOGLE_ADS_ID;
  const label = process.env.NEXT_PUBLIC_GOOGLE_ADS_LEAD_LABEL;
  if (!id || !label || typeof window === "undefined") return;
  const { gtag } = window as Window & { gtag?: (...args: unknown[]) => void };
  gtag?.("event", "conversion", { send_to: `${id}/${label}` });
}
