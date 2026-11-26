/**
 * Customer-facing product names. Keys are stable internal ids; URLs, storefront product types and
 * pricing ids stay as they are. Rename here, not in checkout or API code.
 */

export type ProductDisplay = {
  /** Commercial name shown in headings and menus. */
  name: string;
  /** Recognisable technical or search term, shown alongside the commercial name. */
  technicalName?: string;
  /** Family the product belongs to. */
  family: string;
  href: string;
  /** Primary call to action on the product page. */
  cta: string;
};

export const PRODUCTS = {
  webHosting: { name: "Web Hosting", family: "Cloud & Infrastructure", href: "/hosting/web-hosting", cta: "Choose Hosting Plan" },
  wordpress: { name: "WordPress Hosting", family: "Cloud & Infrastructure", href: "/hosting/wordpress", cta: "Start Your WordPress Site" },
  agency: { name: "Agency Hosting", family: "Cloud & Infrastructure", href: "/hosting/agency", cta: "Explore Agency Hosting" },
  vps: {
    name: "Cloud Instances",
    technicalName: "Virtual Private Servers (VPS)",
    family: "Compute",
    href: "/hosting/vps",
    cta: "Deploy Instance",
  },
  vds: {
    name: "Dedicated Compute",
    technicalName: "Virtual Dedicated Servers (VDS)",
    family: "Compute",
    href: "/hosting/vds",
    cta: "Configure Instance",
  },
  dedicated: {
    name: "Bare Metal",
    technicalName: "Dedicated physical servers",
    family: "Compute",
    href: "/hosting/dedicated-servers",
    cta: "Configure Server",
  },
  domains: { name: "Domains & DNS", family: "Cloud & Infrastructure", href: "/hosting/domains", cta: "Search Domains" },
  ssl: { name: "SSL Certificates", family: "Cloud & Infrastructure", href: "/security/ssl", cta: "Choose Certificate" },
  niscMail: { name: "Nisc Mail", technicalName: "Business email", family: "Email & Collaboration", href: "/hosting/email", cta: "Get Business Email" },
  hybridEmail: { name: "Enterprise Hybrid Email", family: "Email & Collaboration", href: "/hosting/hybrid-email", cta: "Calculate Your Savings" },
  m365: { name: "Microsoft 365", family: "Email & Collaboration", href: "/hosting/microsoft-365", cta: "Choose Licences" },
  workspace: { name: "Google Workspace", family: "Email & Collaboration", href: "/hosting/google-workspace", cta: "Choose Licences" },
  seo: { name: "SEO & AI Search Optimization", family: "Marketing & Growth", href: "/services/seo-ai-search", cta: "Start Optimizing" },
  outreach: {
    name: "Nisc Outreach",
    technicalName: "Agentic email marketing",
    family: "Marketing & Growth",
    href: "/services/email-marketing",
    cta: "Start with Nisc Outreach",
  },
  zepo: { name: "Zepo AI", family: "AI & Automation", href: "/services/zepo-ai", cta: "Try Zepo" },
  websiteBuilder: { name: "AI Website Builder", family: "AI & Automation", href: "/services/ai-website-builder", cta: "Join the waitlist" },
} as const satisfies Record<string, ProductDisplay>;

export type ProductKey = keyof typeof PRODUCTS;

/** "Cloud Instances (VPS)" style label for compact menus. */
export function productMenuLabel(key: ProductKey): string {
  const product: ProductDisplay = PRODUCTS[key];
  if (product.family !== "Compute" || !product.technicalName) return product.name;
  const short = product.technicalName.match(/\(([^)]+)\)/)?.[1];
  return short ? `${product.name} (${short})` : product.name;
}
