import type { ComponentType } from "react";
import {
  AtSign,
  BarChart2,
  Bot,
  Building2,
  Cpu,
  Globe,
  HardDrive,
  LayoutTemplate,
  Lock,
  Mail,
  Megaphone,
  MonitorSmartphone,
  PenTool,
  Plug,
  Rocket,
  Send,
  Server,
  Users,
  Workflow,
  Zap,
} from "lucide-react";
import { PRODUCTS, productMenuLabel } from "@/lib/product-names.ts";

export type GoalIcon = ComponentType<{ size?: number; className?: string }>;

/** Drives the small interface preview drawn for a service in the preview-style cards. */
export type ServiceKind =
  | "domain"
  | "hosting"
  | "wordpress"
  | "mail"
  | "ssl"
  | "design"
  | "seo"
  | "campaign"
  | "ads"
  | "social"
  | "chat"
  | "mcp"
  | "builder"
  | "server"
  | "team";

export type GoalService = {
  kind: ServiceKind;
  icon: GoalIcon;
  label: string;
  desc: string;
  href: string;
  cta: string;
  tag?: "Managed" | "Coming soon";
};

export type Goal = {
  id: string;
  label: string;
  icon: GoalIcon;
  headline: string;
  subtext: string;
  outcomes: string[];
  cta: { label: string; href: string };
  expert: { label: string; href: string };
  services: GoalService[];
};

export const GOALS: Goal[] = [
  {
    id: "online",
    label: "Get Online",
    icon: Globe,
    headline: "Your name, website and email, live today.",
    subtext: "Register a domain, choose hosting and set up email on your own address. Everything is connected in nPanel from the first day.",
    outcomes: ["Domain, DNS and SSL set up together", "Mailboxes on your own domain"],
    cta: { label: "Search Domains", href: PRODUCTS.domains.href },
    expert: { label: "Need a website built?", href: "/services/website-design" },
    services: [
      { kind: "domain", icon: Globe, label: productMenuLabel("domains"), desc: ".ke, .co.ke, .com and more, with live prices", href: PRODUCTS.domains.href, cta: PRODUCTS.domains.cta },
      { kind: "hosting", icon: Server, label: productMenuLabel("webHosting"), desc: "Fast, secure hosting for business websites", href: PRODUCTS.webHosting.href, cta: PRODUCTS.webHosting.cta },
      { kind: "wordpress", icon: Zap, label: productMenuLabel("wordpress"), desc: "WordPress with updates, backups and staging", href: PRODUCTS.wordpress.href, cta: PRODUCTS.wordpress.cta },
      { kind: "mail", icon: Mail, label: productMenuLabel("niscMail"), desc: "Professional email on your own domain", href: PRODUCTS.niscMail.href, cta: PRODUCTS.niscMail.cta },
      { kind: "ssl", icon: Lock, label: productMenuLabel("ssl"), desc: "The HTTPS padlock for every kind of site", href: PRODUCTS.ssl.href, cta: PRODUCTS.ssl.cta },
      { kind: "design", icon: MonitorSmartphone, label: "Website Design", desc: "A site designed and built by our team", href: "/services/website-design", cta: "Discuss Your Project", tag: "Managed" },
    ],
  },
  {
    id: "reach",
    label: "Reach More Customers",
    icon: Megaphone,
    headline: "Get found, then stay in touch.",
    subtext: "Find and fix what holds your site back in search and AI answers, and send campaigns drafted from your brand and goals.",
    outcomes: ["Audits, rankings and AI visibility in one place", "Campaigns drafted by AI, approved by you"],
    cta: { label: "Start Optimizing", href: PRODUCTS.seo.href },
    expert: { label: "Prefer us to run it?", href: "/services" },
    services: [
      { kind: "seo", icon: BarChart2, label: productMenuLabel("seo"), desc: "Audits, keywords, rankings and AI visibility", href: PRODUCTS.seo.href, cta: PRODUCTS.seo.cta },
      { kind: "campaign", icon: Send, label: productMenuLabel("outreach"), desc: "Agentic email marketing from your brand", href: PRODUCTS.outreach.href, cta: PRODUCTS.outreach.cta },
      { kind: "ads", icon: Megaphone, label: "Advertising & Media Buying", desc: "Google, Meta and TikTok campaigns run for you", href: "/services/paid-ads", cta: "Explore Managed Advertising", tag: "Managed" },
      { kind: "social", icon: PenTool, label: "Social Media", desc: "Content, publishing and community", href: "/services/social-media", cta: "Explore Managed Social", tag: "Managed" },
    ],
  },
  {
    id: "automate",
    label: "Automate Your Business",
    icon: Workflow,
    headline: "Let AI take the busywork.",
    subtext: "Zepo AI knows your account. Ask about your products, get email summarised and replies drafted, and connect your mailbox to the AI assistant you already use.",
    outcomes: ["Answers about your own account", "Nothing is bought or sent until you confirm"],
    cta: { label: "Try Zepo", href: PRODUCTS.zepo.href },
    expert: { label: "Explore AI & Automation", href: "/platform#zepo-ai" },
    services: [
      { kind: "chat", icon: Bot, label: productMenuLabel("zepo"), desc: "Your AI inside nPanel, from account to inbox", href: PRODUCTS.zepo.href, cta: PRODUCTS.zepo.cta },
      { kind: "campaign", icon: AtSign, label: "Agentic Email Marketing", desc: "Nisc Outreach drafts, sends and reports", href: PRODUCTS.outreach.href, cta: PRODUCTS.outreach.cta },
      { kind: "mcp", icon: Plug, label: "AI Integrations (Email MCP)", desc: "Use ChatGPT or Claude with your Nisc Cloud email", href: "/platform#email-mcp", cta: "Connect Your Mailbox" },
      { kind: "builder", icon: LayoutTemplate, label: productMenuLabel("websiteBuilder"), desc: "Describe your business, get a website", href: PRODUCTS.websiteBuilder.href, cta: PRODUCTS.websiteBuilder.cta, tag: "Coming soon" },
    ],
  },
  {
    id: "scale",
    label: "Scale Your Operations",
    icon: Rocket,
    headline: "More capacity, more people, more control.",
    subtext: "Move up to dedicated resources, give each person the email licence they need, and manage teams and clients with roles.",
    outcomes: ["Compute from virtual to physical servers", "Premium licences only where they are needed"],
    cta: { label: "Deploy Instance", href: PRODUCTS.vps.href },
    expert: { label: "Large rollout? Talk to Enterprise Sales", href: "/contact?solution=enterprise" },
    services: [
      { kind: "server", icon: Cpu, label: productMenuLabel("vps"), desc: "Virtual servers with root access", href: PRODUCTS.vps.href, cta: PRODUCTS.vps.cta },
      { kind: "server", icon: HardDrive, label: productMenuLabel("vds"), desc: "Reserved CPU and memory for steady workloads", href: PRODUCTS.vds.href, cta: PRODUCTS.vds.cta },
      { kind: "server", icon: Building2, label: productMenuLabel("dedicated"), desc: "Dedicated physical servers, configured to order", href: PRODUCTS.dedicated.href, cta: PRODUCTS.dedicated.cta },
      { kind: "team", icon: Users, label: productMenuLabel("agency"), desc: "Every client site and workspace in one account", href: PRODUCTS.agency.href, cta: PRODUCTS.agency.cta },
      { kind: "mail", icon: Mail, label: productMenuLabel("hybridEmail"), desc: "Nisc Mail with Microsoft 365 or Google Workspace", href: PRODUCTS.hybridEmail.href, cta: PRODUCTS.hybridEmail.cta },
    ],
  },
];
