import { AgencyPlans } from "./_components/AgencyPlans.tsx";
import {
  AgencyComparison,
  AgencyExplained,
  AgencyPlanFit,
  AgencyStart,
} from "./_components/agency-content.tsx";
import ServicePageShell from "@/pages/_components/ServicePageShell";
import { RunGoalArt } from "@/components/artwork/goal-art.tsx";
import { NpanelAgencyArt, NpanelOperationsArt } from "@/components/artwork/npanel-art.tsx";
import { AgencyDeveloperStory } from "@/components/artwork/flagship-art.tsx";
import { Highlight, StepSpotlight } from "@/components/signature/index.ts";
import { ArrowLeftRight, KeyRound, Terminal } from "lucide-react";
export default function AgencyHostingPage() {
  return (
    <ServicePageShell
      badge="Agency Hosting · New"
      primaryCtaLabel="Request a proposal"
      headline="Agency hosting for the websites your clients depend on"
      subtext="Use the same Nisc Cloud products your clients need: web and WordPress hosting, domains, business email and servers, organised by client in nPanel. There is no published agency price list. Tell us about the portfolio and we propose the products, support and price."
      serviceType="hosting"
      closingCard="brief"
      plans={[]}
      plansUnderHero
      customPlansSection={<AgencyPlans />}
      heroIllustration={<NpanelAgencyArt />}
      heroIllustrationBare
      showHeroOverlays={false}
      heroCta2="Compare cloud products"
      heroCta2Href="/hosting"
      showcaseBlocks={[
        {
          tag: "Hosting for agencies",
          headline: "Keep client work moving after launch.",
          body: "Launching a website is only the beginning. Renewals, resource needs and technical support continue throughout the client relationship. Agency hosting gives you a way to plan these responsibilities across your portfolio, with a hosting arrangement matched to the websites you manage.",
          bullets: [
            "Start with a portfolio and workload review",
            "Agree who manages updates, content and support",
            "Define the migration sequence before changing DNS",
          ],
          visual: "speed",
          artwork: <NpanelOperationsArt />,
        },
        {
          tag: "Choose the right setup",
          headline: "Agency hosting or managed WordPress hosting?",
          body: "Choose agency hosting when your main requirement is managing several client websites with different needs. Managed WordPress hosting focuses on the WordPress platform. Your agency portfolio may include WordPress, online stores and custom applications; the appropriate infrastructure depends on those workloads.",
          bullets: [
            "Discuss client access and ownership",
            "Confirm backup retention and restoration scope",
            "Review renewal pricing and upgrade options",
          ],
          visual: "wpStaging",
          artwork: <RunGoalArt />,
          visualRight: true,
        },
      ]}
      contentSlots={{
        afterPricing: <AgencyPlanFit />,
        afterProcess: <AgencyStart />,
        beforeFaq: <AgencyExplained />,
        afterShowcase: (
          <>
          <StepSpotlight
            id="client-portfolio"
            eyebrow="For agencies and developers"
            title={<>Every client in view, <Highlight>technical control</Highlight> when you need it</>}
            intro="Your portfolio sits in nPanel, organised by client. Account managers see what each client has, and developers get the tools to work on the servers behind it."
            steps={[
              { icon: ArrowLeftRight, title: "Switch between clients", text: "Move from one client organisation to the next and see their services in one place." },
              { icon: KeyRound, title: "Agree who has access", text: "Client access and ownership are discussed and set up as part of your proposal." },
              { icon: Terminal, title: "Work on the server", text: "Where your plan includes servers, developers can manage them from a browser terminal in nPanel." },
            ]}
            art={<AgencyDeveloperStory />}
            artLabel="Illustration of switching between client organisations and using a server terminal in nPanel"
          />
          <AgencyComparison />
          </>
        ),
      }}
      faqs={[
        {
          q: "What is agency hosting?",
          a: "Agency hosting is a hosting arrangement for designers, developers and agencies that manage client websites. The important differences are portfolio requirements, access arrangements, support responsibilities and capacity planning.",
        },
        {
          q: "Are agency hosting and reseller hosting the same?",
          a: "Not necessarily. Reseller hosting usually includes the ability to sell hosting accounts under an agreed reseller arrangement. Ask us about your billing, branding and client-access requirements so the proposal clearly states what is included.",
        },
        {
          q: "How much does agency hosting cost in Kenya?",
          a: "Pricing depends on the number and type of websites, storage, traffic, management requirements and support scope. Request a proposal with your portfolio details for an itemised quote in KES.",
        },
        {
          q: "Can you help move existing client websites?",
          a: "Share the current platforms, hosting access and site sizes. We will assess migration requirements, agree the scope and plan the move before any live DNS changes.",
        },
      ]}
      ctaHeadline="Plan the next stage of your agency hosting"
      ctaSubtext="Share your website portfolio, current challenges and expected growth. We will help you choose an appropriate setup."
    />
  );
}
