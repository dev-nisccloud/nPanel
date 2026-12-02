import { useState } from "react";

import { Link } from "react-router-dom";
import { prefetchServerPlans } from "@/lib/prefetch-server-plans.ts";

import {
  AppWindow,
  ArrowRight,
  ArrowLeftRight,
  BarChart2,
  Blocks,
  Briefcase,
  Cpu,
  Globe,
  HardDrive,
  LayoutTemplate,
  Lock,
  Mail,
  Mails,
  Monitor,
  Plug,
  Search,
  Send,
  Server,
  ServerCog,
  Shield,
  ShieldCheck,
  Workflow,
  Zap,
} from "lucide-react";
import { ZepoMascot } from "@/components/zepo-mascot.tsx";
import { PRODUCTS, productMenuLabel } from "@/lib/product-names.ts";

export const productFamilies = [
  {
    label: "Cloud & Infrastructure",
    icon: Server,
    href: "/hosting",
    groups: [
      {
        label: "Hosting",
        items: [
          { label: PRODUCTS.webHosting.name, desc: "Fast, secure hosting for business websites.", href: PRODUCTS.webHosting.href, icon: AppWindow },
          { label: PRODUCTS.wordpress.name, desc: "WordPress with updates, backups and staging.", href: PRODUCTS.wordpress.href, icon: Zap },
          { label: PRODUCTS.agency.name, desc: "Host and manage every client site from one account.", href: PRODUCTS.agency.href, icon: Briefcase },
        ],
      },
      {
        label: "Compute",
        items: [
          { label: productMenuLabel("vps"), desc: "Virtual servers with root access.", href: PRODUCTS.vps.href, icon: Cpu },
          { label: productMenuLabel("vds"), desc: "Reserved CPU and memory for steady workloads.", href: PRODUCTS.vds.href, icon: HardDrive },
          { label: PRODUCTS.dedicated.name, desc: "Dedicated physical servers, configured to order.", href: PRODUCTS.dedicated.href, icon: ServerCog },
        ],
      },
      {
        label: "Domains & DNS",
        items: [
          { label: "Domain Registration", desc: ".ke, .co.ke, .com and more, with DNS in nPanel.", href: "/hosting/domains", icon: Globe },
          { label: "Domain Transfer", desc: "Move an existing domain to Nisc Cloud.", href: "/domain-transfer", icon: ArrowLeftRight },
          { label: "WHOIS Lookup", desc: "Public registration details for any domain.", href: "/whois", icon: Search },
        ],
      },
      {
        label: "SSL & Security",
        items: [
          { label: PRODUCTS.ssl.name, desc: "Sectigo certificates for every kind of site.", href: PRODUCTS.ssl.href, icon: Lock },
          { label: "Email Security", desc: "Spam, phishing and malware filtering.", href: "/security/email", icon: ShieldCheck },
          { label: "Website Security", desc: "Scanning, firewall and recovery options.", href: "/security", icon: Shield },
        ],
      },
    ],
  },
  {
    label: "Email & Collaboration",
    icon: Mail,
    href: "/hosting/email",
    items: [
      { label: PRODUCTS.niscMail.name, desc: "Business email on your own domain.", href: PRODUCTS.niscMail.href, icon: Mail },
      { label: PRODUCTS.hybridEmail.name, desc: "Nisc Mail with Microsoft 365 or Google Workspace.", href: PRODUCTS.hybridEmail.href, icon: Mails },
      { label: PRODUCTS.m365.name, desc: "Microsoft licences through Nisc Cloud.", href: PRODUCTS.m365.href, icon: Monitor },
      { label: PRODUCTS.workspace.name, desc: "Google Workspace licences through Nisc Cloud.", href: PRODUCTS.workspace.href, icon: Blocks },
    ],
  },
  {
    label: "Marketing & Growth",
    icon: BarChart2,
    href: "/services/seo-ai-search",
    items: [
      { label: PRODUCTS.seo.name, desc: "Get discovered on search engines and in AI answers.", href: PRODUCTS.seo.href, icon: BarChart2 },
      { label: PRODUCTS.outreach.name, desc: "Agentic email marketing that drafts and sends campaigns.", href: PRODUCTS.outreach.href, icon: Send },
    ],
  },
  {
    label: "AI & Automation",
    icon: Workflow,
    href: "/services/zepo-ai",
    items: [
      { label: PRODUCTS.zepo.name, desc: "The AI layer across nPanel: answers, drafts and actions.", href: PRODUCTS.zepo.href, icon: ZepoMascot },
      { label: "Agentic Email Marketing", desc: "Campaigns planned and written by Nisc Outreach.", href: PRODUCTS.outreach.href, icon: Send },
      { label: "AI Integrations (Email MCP)", desc: "Connect your mailbox to ChatGPT, Claude and more.", href: "/platform#email-mcp", icon: Plug },
      { label: PRODUCTS.websiteBuilder.name, desc: "Describe your business, get a website.", href: PRODUCTS.websiteBuilder.href, icon: LayoutTemplate },
    ],
  },
];

/** Small badges beside a product name in the desktop and mobile menus. */
export const PRODUCT_TAGS: Record<string, "New" | "Coming soon"> = {
  "/hosting/hybrid-email": "New",
  "/hosting/agency": "New",
  "/services/ai-website-builder": "Coming soon",
  "/services/email-marketing": "New",
};

export function ProductTag({ href }: { href: string }) {
  const tag = PRODUCT_TAGS[href];
  if (!tag) return null;
  return (
    <span className="ml-1.5 whitespace-nowrap rounded-md bg-brand-orange/20 px-1.5 py-0.5 text-[10px] font-semibold text-foreground">
      {tag}
    </span>
  );
}

export function productSections(family: (typeof productFamilies)[number]) {
  if ("groups" in family && family.groups) return family.groups;
  if ("items" in family && family.items) return [{ label: "", items: family.items }];
  return [];
}

export default function ProductsMegaMenu({
  onClose,
  onMouseEnter,
  onMouseLeave,
}: {
  onClose: () => void;
  onMouseEnter: () => void;
  onMouseLeave: () => void;
}) {
  const [selected, setSelected] = useState(0);

  const family = productFamilies[selected];

  const sections = productSections(family);
  const grouped = sections.some((section) => section.label);

  const renderLink = (item: (typeof sections)[number]["items"][number]) => {
    const Icon = item.icon;
    return (
      <Link
        key={item.label}
        to={item.href}
        onClick={onClose}
        onPointerEnter={() => prefetchServerPlans(item.href)}
        onFocus={() => prefetchServerPlans(item.href)}
        className="group flex items-start gap-3 rounded-xl px-3 py-2.5 hover:bg-muted/60 focus-visible:outline-2 focus-visible:outline-primary"
      >
        <Icon
          size={18}
          strokeWidth={1.6}
          className="mt-0.5 shrink-0 text-primary"
        />
        <span className="min-w-0">
          <span className="block text-sm font-semibold leading-snug group-hover:text-primary">
            {item.label}
            <ProductTag href={item.href} />
          </span>
          <span className="mt-0.5 block text-xs leading-snug text-muted-foreground">
            {item.desc}
          </span>
        </span>
      </Link>
    );
  };

  return (
    <div
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      className="glass-surface-strong fixed left-1/2 top-16 z-50 max-h-[calc(100dvh-88px)] w-[min(80vw,1440px)] -translate-x-1/2 overflow-y-auto rounded-2xl text-popover-foreground"
    >
      <div className="grid grid-cols-[260px_minmax(0,1fr)] gap-6 p-6">
        <div className="border-r border-border pr-4">
          <p className="mb-3 px-3 text-xs text-muted-foreground">
            Explore our products
          </p>
          {productFamilies.map((item, index) => {
            const Icon = item.icon;
            return (
              <button
                key={item.label}
                type="button"
                aria-pressed={selected === index}
                onClick={() => setSelected(index)}
                className={`mb-1 flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-semibold focus-visible:outline-2 focus-visible:outline-primary ${selected === index ? "bg-primary/10 text-foreground" : "text-foreground hover:bg-muted"}`}
              >
                <Icon size={18} strokeWidth={1.6} className="shrink-0" />
                {item.label}
              </button>
            );
          })}
        </div>

        <div className="flex h-full min-w-0 flex-col">
          {grouped ? (
            <div className="grid grid-cols-2 gap-x-8 gap-y-5">
              {sections.map((section) => (
                <div key={section.label}>
                  <p className="px-3 pb-1 text-xs font-semibold text-muted-foreground">
                    {section.label}
                  </p>
                  <div className="flex flex-col">
                    {section.items.map((item) => renderLink(item))}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-x-6">
              {sections[0]?.items.map((item) => renderLink(item))}
            </div>
          )}
          <Link
            to={family.href}
            onClick={onClose}
            className={`group ${grouped ? "mt-4" : "mt-auto"} flex min-h-16 items-center justify-between rounded-xl border border-primary/20 bg-primary/[0.06] px-4 py-3 text-sm font-semibold text-foreground transition-colors hover:border-primary/40 hover:bg-primary/[0.1] focus-visible:outline-2 focus-visible:outline-primary`}
          >
            <span>
              <span className="block text-[10px] font-bold uppercase tracking-[0.16em] text-primary">
                Explore category
              </span>
              <span className="mt-0.5 block">View all {family.label}</span>
            </span>
            <span className="flex size-8 items-center justify-center rounded-full bg-primary text-primary-foreground transition-transform group-hover:translate-x-0.5">
              <ArrowRight size={15} aria-hidden />
            </span>
          </Link>
        </div>
      </div>
    </div>
  );
}
