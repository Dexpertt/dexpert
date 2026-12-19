import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo";
import { site } from "@/lib/site";
import { LegalPage } from "@/components/legal/legal-page";

export const metadata: Metadata = buildMetadata({
  title: "Refund & Cancellation Policy | D Expert",
  description: "How cancellations and refunds work for D Expert's one-time projects and monthly service plans.",
  path: "/refund-policy",
});

export default function RefundPolicyPage() {
  return (
    <LegalPage
      title="Refund & Cancellation Policy"
      path="/refund-policy"
      intro={<>We want every client to be clear on how cancellations and refunds work before any payment is made.</>}
      sections={[
        {
          heading: "Free consultation",
          body: <p>Consultations, demos and the free tools on this website are free of charge and carry no obligation.</p>,
        },
        {
          heading: "Monthly plans",
          body: <p>Monthly plans have a 3-month minimum term (unless your proposal says otherwise). After that, they can be cancelled at any time with 30 days&rsquo; written notice to <a href={`mailto:${site.email}`}>{site.email}</a>. Fees for the current paid month are not refundable, but no further charges are raised after the notice period ends. Any work completed up to that date is handed over to you.</p>,
        },
        {
          heading: "One-time projects and setup fees",
          body: (
            <ul>
              <li>If you cancel before work has started, any advance paid is refunded in full.</li>
              <li>If you cancel after work has started, we refund the advance minus the value of work already completed, as described in your proposal.</li>
              <li>Once a project milestone has been delivered and approved, payment for that milestone is non-refundable.</li>
            </ul>
          ),
        },
        {
          heading: "Third-party costs",
          body: <p>Money spent on your behalf with third parties, such as advertising spend, domain names, software subscriptions, telephony and AI usage, cannot be refunded by us once spent.</p>,
        },
        {
          heading: "How refunds are paid",
          body: <p>Approved refunds are processed within 7–10 working days to the original payment method.</p>,
        },
        {
          heading: "Contact",
          body: (
            <p>
              To cancel or request a refund, email <a href={`mailto:${site.email}`}>{site.email}</a> or call <a href={`tel:${site.phoneRaw}`}>{site.phone}</a> ({site.hoursLabel}).
            </p>
          ),
        },
      ]}
    />
  );
}
