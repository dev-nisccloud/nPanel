import { BRAND } from "@/lib/brand.ts";
import { faqJsonLd, usePageMeta } from "@/lib/seo.ts";
import { ChooseHowYouWork } from "@/components/choose-how-you-work.tsx";
import { HOME_FAQ_CATEGORIES } from "./_components/home-faqs.ts";
import Navbar from "./_components/Navbar.tsx";
import HomeHero from "./_components/home/HomeHero.tsx";
import ProductEcosystem from "./_components/home/ProductEcosystem.tsx";
import DomainSearch from "./_components/DomainSearch.tsx";
import NpanelShowcase from "./_components/NpanelShowcase.tsx";
import GoalSelector from "./_components/home/GoalSelector.tsx";
import FeaturedMarketing from "./_components/home/FeaturedMarketing.tsx";
import ZepoSection from "./_components/home/ZepoSection.tsx";
import { AudienceSolutions, CustomerStories, SecurityReliability } from "./_components/home/sections.tsx";
import Faq from "./_components/Faq.tsx";
import HomeClosing from "./_components/HomeClosing.tsx";
import Footer from "./_components/Footer.tsx";

const HOME_FAQ_JSONLD = faqJsonLd(
  HOME_FAQ_CATEGORIES.flatMap((c) => c.items).map((f) => ({ q: f.question, a: f.answer })),
);

export default function Index() {
  usePageMeta({
    title: BRAND.metaTitle,
    description: BRAND.metaDescription,
    canonicalPath: "/",
    jsonLd: HOME_FAQ_JSONLD,
  });

  return (
    <div className="min-h-screen bg-background text-foreground overflow-x-hidden">
      <Navbar />
      <main id="main-content">
        <HomeHero />
        <GoalSelector cards="icons" />
        <ProductEcosystem />
        <DomainSearch compact />
        <NpanelShowcase />
        <FeaturedMarketing />
        <ZepoSection />
        <ChooseHowYouWork
          id="how-you-work"
          selfService={{
            points: [
              "Buy online with prices shown before checkout",
              "Activate and configure products in nPanel",
              "Use Zepo AI and the marketing tools on your own",
            ],
            cta: { label: "Get Started", href: "/pricing" },
          }}
          managed={{
            points: [
              "Managed cloud, email, SEO, advertising, social and email marketing",
              "Specialists for brand, websites, ecommerce and custom software",
              "Add expertise to any product, at any size of business",
            ],
            cta: { label: "Explore Managed Options", href: "/services" },
          }}
        />
        <AudienceSolutions />
        <CustomerStories />
        <SecurityReliability />
        <Faq />
        <HomeClosing />
      </main>
      <Footer />
    </div>
  );
}
