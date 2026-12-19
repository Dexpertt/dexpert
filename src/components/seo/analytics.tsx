import Script from "next/script";

/**
 * Google tag (GA4 and/or Google Ads), loaded after the page is interactive.
 * Set NEXT_PUBLIC_GA_ID (G-XXXX) and/or NEXT_PUBLIC_GOOGLE_ADS_ID (AW-XXXX) to enable.
 */
export function Analytics() {
  const ids = [process.env.NEXT_PUBLIC_GA_ID, process.env.NEXT_PUBLIC_GOOGLE_ADS_ID].filter(Boolean) as string[];
  if (ids.length === 0) return null;
  return (
    <>
      <Script src={`https://www.googletagmanager.com/gtag/js?id=${ids[0]}`} strategy="afterInteractive" />
      <Script id="gtag-init" strategy="afterInteractive">
        {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());${ids.map((id) => `gtag('config','${id}');`).join("")}`}
      </Script>
    </>
  );
}
