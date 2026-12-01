import type { ComponentType } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, BarChart2, Cloud, Mail, Workflow } from "lucide-react";
import { PRODUCTS, productMenuLabel, type ProductKey } from "@/lib/product-names.ts";
import { trackEvent } from "@/lib/track.ts";
import { ProductTag } from "../ProductsMegaMenu.tsx";

type Family = {
  title: string;
  icon: ComponentType<{ className?: string }>;
  summary: string;
  products: { key: ProductKey; desc: string }[];
  href: string;
};

const FAMILIES: Family[] = [
  {
    title: "Cloud & Infrastructure",
    icon: Cloud,
    summary: "Hosting, compute, domains and certificates you deploy and manage yourself.",
    href: "/hosting",
    products: [
      { key: "webHosting", desc: "Business websites" },
      { key: "wordpress", desc: "WordPress, set up for you" },
      { key: "agency", desc: "Every client site, one account" },
      { key: "vps", desc: "Virtual servers with root access" },
      { key: "vds", desc: "Reserved CPU and memory" },
      { key: "dedicated", desc: "Dedicated physical servers" },
      { key: "domains", desc: ".ke, .co.ke, .com and more" },
      { key: "ssl", desc: "Sectigo certificates" },
    ],
  },
  {
    title: "Email & Collaboration",
    icon: Mail,
    summary: "Business email on your domain, with premium productivity licences where people need them.",
    href: "/hosting/email",
    products: [
      { key: "niscMail", desc: "Email on your own domain" },
      { key: "hybridEmail", desc: "Mix Nisc Mail with premium licences" },
      { key: "m365", desc: "Microsoft licences through us" },
      { key: "workspace", desc: "Google licences through us" },
    ],
  },
  {
    title: "Marketing & Growth",
    icon: BarChart2,
    summary: "Intelligent marketing tools to get found and turn interest into customers.",
    href: "/services/seo-ai-search",
    products: [
      { key: "seo", desc: "Audits, recommendations and reports" },
      { key: "outreach", desc: "Campaigns drafted from your brand" },
    ],
  },
  {
    title: "AI & Automation",
    icon: Workflow,
    summary: "AI built into nPanel that answers, drafts and helps you act across your products.",
    href: "/services/zepo-ai",
    products: [
      { key: "zepo", desc: "Your account-aware AI assistant" },
      { key: "websiteBuilder", desc: "Describe your business, get a website" },
    ],
  },
];

/** Homepage section 3: every product family, connected through nPanel. */
export default function ProductEcosystem() {
  return (
    <section id="products" aria-labelledby="products-heading" className="scroll-mt-20 py-14 md:py-20">
      <div className="mx-auto max-w-7xl px-4 md:px-8">
        <div className="mx-auto mb-10 max-w-2xl text-center">
          <p className="type-label mb-2 text-primary">One connected platform</p>
          <h2 id="products-heading" className="type-h2 text-balance">
            Products that work together, from one account.
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground md:text-base">
            Buy online, with hosting, domains and servers set up automatically after payment, and manage everything in nPanel. Domains connect to hosting, hosting to
            email, and Zepo AI works across all of it.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {FAMILIES.map(({ title, icon: Icon, summary, products, href }) => (
            <article key={title} className="flex flex-col rounded-3xl border border-border bg-card p-6">
              <div className="mb-4 flex items-start gap-3">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                  <Icon className="size-5" aria-hidden />
                </span>
                <div>
                  <h3 className="type-h3">{title}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">{summary}</p>
                </div>
              </div>
              <ul className="grid flex-1 content-start gap-1 sm:grid-cols-2">
                {products.map(({ key, desc }) => {
                  const product = PRODUCTS[key];
                  return (
                    <li key={key}>
                      <Link
                        to={product.href}
                        onClick={() => trackEvent("product_click", { product: product.name, href: product.href, source: "homepage_ecosystem" })}
                        className="group flex flex-col rounded-xl px-3 py-2 transition-colors hover:bg-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                      >
                        <span className="text-sm font-semibold group-hover:text-primary">
                          {productMenuLabel(key)}
                          <ProductTag href={product.href} />
                        </span>
                        <span className="text-xs text-muted-foreground">{desc}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
              <Link
                to={href}
                className="mt-4 inline-flex items-center gap-1.5 self-start text-sm font-semibold text-primary underline-offset-4 hover:underline"
              >
                Explore {title}
                <ArrowRight className="size-4" aria-hidden />
              </Link>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
