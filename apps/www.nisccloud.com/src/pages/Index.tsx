import { BRAND } from "@/lib/brand.ts";
import { faqJsonLd, usePageMeta } from "@/lib/seo.ts";
import { ChooseHowYouWork, type ModeAvailability } from "@/components/choose-how-you-work.tsx";
import { PRODUCTS } from "@/lib/product-names.ts";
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

const HOW_YOU_WORK_AVAILABILITY: ModeAvailability[] = [
  {
    product: "Hosting, email & domains",
    href: "/hosting",
    selfService: "Buy online, set up automatically, manage in nPanel",
    autopilot: "Zepo AI looks up your services and answers questions",
    managed: "Website maintenance and recovery",
  },
  {
    product: "Compute (VPS, VDS, Bare Metal)",
    href: PRODUCTS.vps.href,
    selfService: "Deploy from live inventory, full root access",
    autopilot: "Zepo AI looks up your servers and plans",
    managed: "Server management add-on where offered",
  },
  {
    product: PRODUCTS.seo.name,
    href: PRODUCTS.seo.href,
    selfService: "Search Console and GA4 reports in nPanel",
    autopilot: null,
    managed: "Monthly plans delivered by our specialists",
  },
  {
    product: PRODUCTS.outreach.name,
    href: PRODUCTS.outreach.href,
    selfService: "Audiences, campaigns and reports",
    autopilot: "AI-drafted designs, sent on your schedule",
    managed: null,
  },
  {
    product: PRODUCTS.zepo.name,
    href: PRODUCTS.zepo.href,
    selfService: "Chat, documents, slides and images",
    autopilot: "Drafts and account answers. Opens a support ticket when you need a person",
    managed: null,
  },
];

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
        <NpanelShowcase />
        <ProductEcosystem />
        <DomainSearch compact />
        <FeaturedMarketing />
        <ZepoSection />
        <ChooseHowYouWork
          id="how-you-work"
          selfService={{
            points: [
              "Buy online with prices shown before checkout",
              "Hosting, email, domains and servers set up automatically after payment",
              "Manage services, team and billing in nPanel",
            ],
            cta: { label: "Get Started", href: "/pricing" },
          }}
          autopilot={{
            points: [
              "Zepo AI answers questions about your account and drafts documents, slides and images",
              "Nisc Outreach drafts campaign designs with AI and sends them on the schedule you set",
              "Renewal reminders go out automatically",
            ],
            note: "Choose how much you hand over. Review actions before they run, or allow selected tasks within limits you set. See what happened, pause future work and bring in our team when needed.",
            cta: { label: "Explore Zepo AI", href: PRODUCTS.zepo.href },
          }}
          managed={{
            points: [
              "SEO & AI Search plans delivered by our specialists every month",
              "Managed advertising, social media and website maintenance",
              "Server management as a checkout add-on where the server offers it",
            ],
            cta: { label: "Explore Managed Options", href: "/services" },
          }}
          availability={HOW_YOU_WORK_AVAILABILITY}
          professional={{ label: "Brand, websites, ecommerce and custom software are available as professional services.", href: "/services" }}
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
