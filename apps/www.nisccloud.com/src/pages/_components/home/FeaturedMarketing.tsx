import type { ComponentType } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Check } from "lucide-react";
import { Button } from "@/components/ui/button.tsx";
import { SeoStory } from "@/components/artwork/npanel-stories";
import { OutreachStory } from "@/components/artwork/npanel-stories/ai-stories.tsx";
import { PRODUCTS } from "@/lib/product-names.ts";

type Feature = {
  eyebrow: string;
  heading: string;
  body: string;
  points: string[];
  cta: { label: string; href: string };
  managed: { label: string; href: string };
  Art: ComponentType<{ active?: boolean; compact?: boolean }>;
};

const FEATURES: Feature[] = [
  {
    eyebrow: PRODUCTS.seo.name,
    heading: "Get discovered on search engines and in AI answers.",
    body: "Audit your site, research keywords, track rankings and see how AI assistants mention your business, all from nPanel.",
    points: [
      "Site audits, keyword research and rank tracking",
      "AI visibility across ChatGPT, Claude, Gemini and Perplexity",
      "Reports and alerts you can share",
    ],
    cta: { label: PRODUCTS.seo.cta, href: PRODUCTS.seo.href },
    managed: { label: "Explore managed Ovnia Discover", href: `${PRODUCTS.seo.href}#managed` },
    Art: SeoStory,
  },
  {
    eyebrow: `${PRODUCTS.outreach.name} · Agentic email marketing`,
    heading: "Create smarter campaigns. Automate your email marketing.",
    body: "Describe the goal and Nisc Outreach picks up your brand from your website, drafts the campaign, sends it to your lists and reports on the results.",
    points: ["Campaigns drafted from your brand and objective", "You approve before anything is sent", "Opens, clicks and results in one place"],
    cta: { label: PRODUCTS.outreach.cta, href: PRODUCTS.outreach.href },
    managed: { label: "Explore Managed Email Marketing", href: `${PRODUCTS.outreach.href}#managed` },
    Art: OutreachStory,
  },
];

/** Homepage section 6: the two intelligent marketing products. */
export default function FeaturedMarketing() {
  return (
    <section aria-labelledby="marketing-heading" className="border-y border-border bg-muted/30 py-14 md:py-20">
      <div className="mx-auto max-w-7xl px-4 md:px-8">
        <div className="mx-auto mb-10 max-w-2xl text-center">
          <p className="type-label mb-2 text-primary">Intelligent marketing tools</p>
          <h2 id="marketing-heading" className="type-h2 text-balance">
            Marketing technology you run yourself.
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground md:text-base">
            Use the tools on your own, or add our specialists when you want the work done for you.
          </p>
        </div>

        <div className="space-y-6">
          {FEATURES.map(({ eyebrow, heading, body, points, cta, managed, Art }, index) => (
            <article
              key={eyebrow}
              className="grid items-center gap-8 rounded-3xl border border-border bg-card p-6 md:p-8 lg:grid-cols-2 lg:gap-12"
            >
              <div className={index % 2 ? "lg:order-2" : undefined}>
                <p className="type-label mb-2 text-primary">{eyebrow}</p>
                <h3 className="type-h2 text-balance">{heading}</h3>
                <p className="mt-3 leading-relaxed text-muted-foreground">{body}</p>
                <ul className="mt-5 space-y-2.5">
                  {points.map((point) => (
                    <li key={point} className="flex items-start gap-3 text-sm">
                      <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-primary/15 text-primary">
                        <Check className="size-3" aria-hidden />
                      </span>
                      {point}
                    </li>
                  ))}
                </ul>
                <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
                  <Button asChild className="h-11 gap-2 rounded-[10px] px-6 font-semibold">
                    <Link to={cta.href}>
                      {cta.label}
                      <ArrowRight className="size-4" aria-hidden />
                    </Link>
                  </Button>
                  <Link to={managed.href} className="px-2 text-sm font-semibold underline-offset-4 hover:underline">
                    {managed.label}
                  </Link>
                </div>
              </div>
              <div className="min-w-0">
                <Art compact />
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
