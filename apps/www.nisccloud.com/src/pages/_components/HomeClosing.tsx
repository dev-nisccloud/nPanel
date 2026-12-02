import { Link } from "react-router-dom";
import { ArrowRight, Building2, ShoppingCart } from "lucide-react";
import { Button } from "@/components/ui/button.tsx";
import ProposalEnquiry from "@/components/ProposalEnquiry.tsx";
import { PRODUCTS, productMenuLabel } from "@/lib/product-names.ts";

const selfServiceProducts = (["domains", "webHosting", "niscMail", "vps", "seo", "outreach"] as const).map((key) => ({
  label: productMenuLabel(key),
  href: PRODUCTS[key].href,
}));

/** Homepage close: start on your own, or bring in our experts for managed, enterprise or professional work. */
export default function HomeClosing() {
  return (
    <section
      id="get-started"
      aria-labelledby="closing-heading"
      className="py-14 md:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 md:px-8">
        <div className="mx-auto mb-10 max-w-2xl text-center">
          <h2
            id="closing-heading"
            className="type-h2 text-balance"
          >
            Get started your way.
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground md:text-base">
            Choose a product and start today, or tell us what you need managed,
            built or rolled out and we will prepare a proposal.
          </p>
        </div>

        <div className="grid gap-5 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
          <div className="flex flex-col rounded-3xl bg-primary p-7 text-white md:p-8 lg:sticky lg:top-24 lg:self-start">
            <ShoppingCart className="mb-5 size-8" aria-hidden />
            <p className="type-label">Self-service</p>
            <h3 className="type-h3 mt-2">
              Start on your own.
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-white/80">
              Prices are shown before checkout. Activate and manage everything in
              nPanel.
            </p>
            <ul className="mt-6 grid gap-2 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
              {selfServiceProducts.map(({ label, href }) => (
                <li key={label}>
                  <Link
                    to={href}
                    className="flex items-center justify-between gap-2 rounded-xl bg-white/40 px-3.5 py-2.5 text-sm font-semibold text-[#02070a] transition-colors hover:bg-white/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#02070a]"
                  >
                    {label}
                    <ArrowRight className="size-3.5" aria-hidden />
                  </Link>
                </li>
              ))}
            </ul>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row lg:flex-col xl:flex-row">
              <Button
                asChild
                size="lg"
                className="gap-2 rounded-[10px] bg-[#02070a] font-semibold text-white hover:bg-[#02070a]/85"
              >
                <Link to="/pricing">
                  Get Started
                  <ArrowRight className="size-4" aria-hidden />
                </Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="ghost"
                className="rounded-[10px] border border-white/40 font-semibold text-white hover:bg-white/20 hover:text-white"
              >
                <a href="#products">Explore Products</a>
              </Button>
            </div>
          </div>

          <div id="proposal" className="scroll-mt-24">
            <div className="mb-4 flex items-start gap-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-[#38b6ff] dark:text-[#38b6ff]">
                <Building2 className="size-5" aria-hidden />
              </span>
              <div>
                <h3 className="type-h3">
                  Talk to our experts
                </h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  Managed services, enterprise rollouts and professional projects.
                  Tell us what you need in three short steps and we will reply with
                  the next step and, where it fits, a scoped proposal.
                </p>
              </div>
            </div>
            <ProposalEnquiry source="homepage" />
          </div>
        </div>
      </div>
    </section>
  );
}
