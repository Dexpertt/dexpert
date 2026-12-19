import type { Metadata } from "next";
import Link from "next/link";
import { buildMetadata } from "@/lib/seo";
import { site } from "@/lib/site";
import { LegalPage } from "@/components/legal/legal-page";

export const metadata: Metadata = buildMetadata({
  title: "Privacy Policy | D Expert",
  description: "How D Expert collects, uses, stores and protects personal information shared through dexpert.in, our forms, calls, chat and AI voice demo.",
  path: "/privacy-policy",
});

export default function PrivacyPolicyPage() {
  return (
    <LegalPage
      title="Privacy Policy"
      path="/privacy-policy"
      intro={<>This policy explains what personal information {site.name} (&ldquo;we&rdquo;, &ldquo;us&rdquo;) collects when you use {site.url.replace("https://", "")}, how we use it and the choices you have.</>}
      sections={[
        {
          heading: "Who we are",
          body: (
            <p>
              {site.name} is an AI automation and digital marketing agency founded by {site.founder.name}, based in {site.address.locality}, {site.address.countryName}. You can contact us at{" "}
              <a href={`mailto:${site.email}`}>{site.email}</a> or <a href={`tel:${site.phoneRaw}`}>{site.phone}</a>.
            </p>
          ),
        },
        {
          heading: "Information we collect",
          body: (
            <>
              <p><strong>Information you give us:</strong> when you fill in a contact, consultation, audit or tool form, we collect the details you enter, such as your name, email address, phone number, business name, website URL and your message.</p>
              <p><strong>Calls and chats:</strong> if you call or message us on WhatsApp, we receive your phone number and the content of the conversation.</p>
              <p><strong>AI voice demo:</strong> if you start the voice demo, your microphone audio is streamed to our voice AI provider only for the duration of the demo so the AI agent can respond. You choose when to start and end the demo.</p>
              <p><strong>Usage data:</strong> like most websites, our hosting and analytics providers automatically record technical information such as your IP address, browser type, pages visited and the referring page. We may use cookies and similar technologies for analytics and to measure advertising (for example Google Analytics and Google Ads conversion tracking).</p>
            </>
          ),
        },
        {
          heading: "How we use your information",
          body: (
            <ul>
              <li>To reply to your enquiry, prepare audits or proposals, and schedule consultations.</li>
              <li>To provide, run and improve our services and this website.</li>
              <li>To send you information you asked for. We may follow up about your enquiry; you can ask us to stop at any time.</li>
              <li>To measure the performance of our website and advertising.</li>
              <li>To keep the website secure and comply with legal obligations.</li>
            </ul>
          ),
        },
        {
          heading: "Sharing your information",
          body: (
            <>
              <p>We do <strong>not</strong> sell or rent your personal information. We share it only with service providers that help us run our business, under their own privacy and security terms, such as:</p>
              <ul>
                <li>Website hosting (Vercel)</li>
                <li>Appointment scheduling (Calendly)</li>
                <li>Voice AI for the live demo (ElevenLabs)</li>
                <li>Email, CRM and messaging tools we use to manage enquiries (for example WhatsApp)</li>
                <li>Analytics and advertising measurement (Google)</li>
              </ul>
              <p>We may also disclose information if required by law or to protect our rights.</p>
            </>
          ),
        },
        {
          heading: "Cookies",
          body: <p>Cookies help us understand how visitors use the site and whether our ads are effective. You can block or delete cookies in your browser settings; the site will still work. You can also opt out of Google Analytics using Google&rsquo;s browser add-on and manage ad personalisation at adssettings.google.com.</p>,
        },
        {
          heading: "Data retention and security",
          body: <p>We keep enquiry information only as long as needed to respond to you, provide our services, or meet legal and accounting requirements, and then delete it. We use reasonable technical and organisational measures, including encrypted (HTTPS) connections, to protect your data. No method of transmission over the internet is completely secure.</p>,
        },
        {
          heading: "Your rights",
          body: <p>Subject to applicable law, including India&rsquo;s Digital Personal Data Protection Act, 2023, you can ask to access, correct or delete your personal data, or withdraw consent for us to contact you. Email <a href={`mailto:${site.email}`}>{site.email}</a> and we will respond within a reasonable time.</p>,
        },
        {
          heading: "Children",
          body: <p>Our services are for businesses. We do not knowingly collect personal information from children under 18.</p>,
        },
        {
          heading: "Changes and contact",
          body: (
            <p>
              We may update this policy from time to time; the date at the top shows the latest version. Questions or complaints can be sent to <a href={`mailto:${site.email}`}>{site.email}</a>. See also our <Link href="/terms-and-conditions">Terms &amp; Conditions</Link> and <Link href="/refund-policy">Refund &amp; Cancellation Policy</Link>.
            </p>
          ),
        },
      ]}
    />
  );
}
