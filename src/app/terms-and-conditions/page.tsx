import type { Metadata } from "next";
import Link from "next/link";
import { buildMetadata } from "@/lib/seo";
import { site } from "@/lib/site";
import { LegalPage } from "@/components/legal/legal-page";

export const metadata: Metadata = buildMetadata({
  title: "Terms & Conditions | D Expert",
  description: "Terms that apply to using dexpert.in and to D Expert's AI automation, website and digital marketing services.",
  path: "/terms-and-conditions",
});

export default function TermsPage() {
  return (
    <LegalPage
      title="Terms & Conditions"
      path="/terms-and-conditions"
      intro={<>These terms apply to your use of this website and to services provided by {site.name}. By using the website or engaging our services, you agree to them.</>}
      sections={[
        {
          heading: "Our services",
          body: <p>{site.name} provides AI voice agents, AI chatbots, workflow and CRM automation, website design and development, branding and digital marketing services. The exact scope, deliverables, timeline and fees for any project are agreed in writing (proposal, quote or invoice) before work starts. If anything in a signed proposal differs from these terms, the proposal applies.</p>,
        },
        {
          heading: "Website content and free tools",
          body: <p>Information on this website, including blog articles, calculators, audits and AI-generated reports, is general guidance only and not professional, legal or financial advice. Estimates produced by our tools are based on the assumptions shown and are not promises of results. Sample projects and example scenarios on this site are illustrative and do not describe any specific client&rsquo;s results.</p>,
        },
        {
          heading: "No guaranteed results",
          body: <p>Marketing, advertising and automation results depend on many factors outside our control, including your market, offer, budget, competition and platform policies. We commit to doing professional work and reporting transparently, but we do not guarantee specific rankings, leads, sales or revenue.</p>,
        },
        {
          heading: "Fees and payment",
          body: <p>Prices shown on the website are starting prices in Indian Rupees (with approximate US dollar equivalents) and may change. Final pricing is confirmed in your quote. Applicable taxes (such as GST) are extra unless stated. Monthly retainers are billed in advance. Third-party costs such as ad spend, software subscriptions, telephony and AI usage are paid by the client directly or reimbursed at cost unless the quote says otherwise.</p>,
        },
        {
          heading: "Client responsibilities",
          body: <p>You agree to provide accurate information, timely feedback and the access needed to deliver the work, and you confirm that you have the rights to any content, logos or data you give us. You are responsible for using AI agents and messaging in line with applicable laws, including consent and disclosure requirements for calls and messages to your customers.</p>,
        },
        {
          heading: "Ownership",
          body: <p>Once paid in full, you own the website content, designs and automations created specifically for you. We build in accounts you own wherever possible. We keep ownership of our pre-existing tools, templates and know-how, and may show non-confidential work in our portfolio unless you ask us not to.</p>,
        },
        {
          heading: "Third-party platforms",
          body: <p>Our work relies on third-party platforms (for example Google, Meta, WhatsApp, OpenAI, ElevenLabs, Calendly and hosting providers). Their availability, pricing and policies are outside our control, and we are not liable for their outages or changes.</p>,
        },
        {
          heading: "Limitation of liability",
          body: <p>To the extent permitted by law, our total liability for any claim relating to our services is limited to the fees you paid us for the affected service in the three months before the claim. We are not liable for indirect or consequential losses such as lost profits or data.</p>,
        },
        {
          heading: "Cancellations and refunds",
          body: <p>Please see our <Link href="/refund-policy">Refund &amp; Cancellation Policy</Link>.</p>,
        },
        {
          heading: "Governing law and contact",
          body: (
            <p>
              These terms are governed by the laws of India, and courts in New Delhi have jurisdiction. Questions: <a href={`mailto:${site.email}`}>{site.email}</a> or <a href={`tel:${site.phoneRaw}`}>{site.phone}</a>. Our <Link href="/privacy-policy">Privacy Policy</Link> explains how we handle personal data.
            </p>
          ),
        },
      ]}
    />
  );
}
