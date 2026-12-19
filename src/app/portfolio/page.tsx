import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo";
import { PageHero } from "@/components/shared/page-hero";
import { PortfolioGrid } from "@/components/portfolio/portfolio-grid";
import { CTASection } from "@/components/sections/cta-section";
import { TrustStats } from "@/components/sections/home/trust-stats";

export const metadata: Metadata = buildMetadata({
  title: "Portfolio | AI Agents, Automation & Website Projects | D Expert",
  description:
    "Explore D Expert sample projects: AI receptionists, lead qualification agents, AI chatbots, ecommerce automation, and high-converting websites for dental clinics, roofers, contractors, real estate and restaurants.",
  path: "/portfolio",
  keywords: ["AI agency portfolio", "website design portfolio", "AI automation case examples"],
});

export default function PortfolioPage() {
  return (
    <>
      <PageHero
        eyebrow="Sample Projects"
        title={
          <>
            Work that <span className="text-gradient-animated">answers, books & sells</span>
          </>
        }
        description="Example builds that show how we design AI voice agents, chatbots, automation systems and websites for clinics, local service businesses, real estate, ecommerce and startups. These are illustrative solution examples, not individual client results."
        breadcrumbs={[{ name: "Portfolio", path: "/portfolio" }]}
      />
      <section className="pb-16">
        <div className="container-x">
          <PortfolioGrid />
        </div>
      </section>
      <TrustStats />
      <CTASection title="Want a system like this?" description="Tell us about your business and we'll show you exactly what we'd build, and what it could do for you." />
    </>
  );
}
