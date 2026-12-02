import type { ComponentType } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  Briefcase,
  Building2,
  Code2,
  DatabaseBackup,
  FileCheck2,
  KeyRound,
  LifeBuoy,
  Lock,
  ShieldCheck,
  Store,
} from "lucide-react";
import { WORK_PROJECTS } from "@/lib/work-projects.ts";

type Audience = {
  icon: ComponentType<{ className?: string }>;
  title: string;
  body: string;
  links: { label: string; href: string }[];
};

const AUDIENCES: Audience[] = [
  {
    icon: Store,
    title: "Businesses",
    body: "Get online, look professional and reach customers, with experts on hand when you want them.",
    links: [
      { label: "See plans and prices", href: "/pricing" },
      { label: "Business email", href: "/hosting/email" },
    ],
  },
  {
    icon: Building2,
    title: "Enterprises",
    body: "Run the products yourself at scale, with team roles, hybrid email licensing and contractual service levels.",
    links: [
      { label: "Talk to Enterprise Sales", href: "/contact?solution=enterprise" },
      { label: "Service Level Agreement", href: "/sla" },
    ],
  },
  {
    icon: Briefcase,
    title: "Agencies",
    body: "Host client websites, keep a separate workspace for each client and invite their teams without sharing passwords.",
    links: [
      { label: "Explore Agency Hosting", href: "/hosting/agency" },
      { label: "Nisc Outreach for clients", href: "/services/email-marketing" },
    ],
  },
  {
    icon: Code2,
    title: "Developers",
    body: "Deploy cloud instances, open an SSH terminal in nPanel and connect your mailbox to AI tools through the email MCP.",
    links: [
      { label: "Deploy Instance", href: "/hosting/vps" },
      { label: "Email MCP", href: "/platform#email-mcp" },
    ],
  },
];

/** Homepage section 9: who Nisc Cloud is built for. */
export function AudienceSolutions() {
  return (
    <section aria-labelledby="audiences-heading" className="border-y border-border bg-muted/30 py-14 md:py-20">
      <div className="mx-auto max-w-7xl px-4 md:px-8">
        <div className="mx-auto mb-10 max-w-2xl text-center">
          <p className="type-label mb-2 text-primary">Solutions</p>
          <h2 id="audiences-heading" className="type-h2 text-balance">
            Built for businesses, enterprises, agencies and developers.
          </h2>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {AUDIENCES.map(({ icon: Icon, title, body, links }) => (
            <article key={title} className="flex flex-col rounded-3xl border border-border bg-card p-6">
              <span className="mb-5 flex size-11 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                <Icon className="size-5" aria-hidden />
              </span>
              <h3 className="type-h3 font-semibold">{title}</h3>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground">{body}</p>
              <ul className="mt-5 space-y-1.5">
                {links.map((link) => (
                  <li key={link.href}>
                    <Link to={link.href} className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary underline-offset-4 hover:underline">
                      {link.label}
                      <ArrowRight className="size-3.5" aria-hidden />
                    </Link>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

/** Homepage section 10: real customer projects from /work. Nothing beyond the confirmed role is claimed. */
export function CustomerStories() {
  const projects = WORK_PROJECTS.filter((p) => p.fit === "cover").slice(0, 4);
  return (
    <section aria-labelledby="stories-heading" className="py-14 md:py-20">
      <div className="mx-auto max-w-7xl px-4 md:px-8">
        <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <p className="type-label mb-2 text-primary">Customer work</p>
            <h2 id="stories-heading" className="type-h2 text-balance">
              Businesses that run on Nisc Cloud.
            </h2>
          </div>
          <Link to="/work" className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary underline-offset-4 hover:underline">
            See all customer work
            <ArrowRight className="size-4" aria-hidden />
          </Link>
        </div>
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {projects.map((project) => (
            <li key={project.id}>
              <a
                href={project.href}
                target="_blank"
                rel="noopener noreferrer"
                className="group block overflow-hidden rounded-3xl border border-border bg-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                <img
                  src={project.image}
                  alt={`${project.name} website`}
                  loading="lazy"
                  decoding="async"
                  className="aspect-[4/3] w-full object-cover transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transition-none"
                />
                <span className="block p-5">
                  <span className="flex items-center justify-between gap-2">
                    <span className="font-semibold">{project.name}</span>
                    <ArrowUpRight className="size-4 text-muted-foreground group-hover:text-primary" aria-hidden />
                  </span>
                  <span className="mt-1 block text-sm text-muted-foreground">{project.summary}</span>
                  <span className="mt-3 inline-flex rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-semibold text-primary">
                    {project.role}
                  </span>
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

const RELIABILITY = [
  { icon: FileCheck2, title: "99.9% uptime commitment", body: "Monthly uptime for hosting, email, cloud servers and domains, with service credits in the SLA.", href: "/sla" },
  { icon: DatabaseBackup, title: "Daily backups, kept 60 days", body: "Restore requests are handled as high priority under the SLA.", href: "/sla" },
  { icon: Lock, title: "SSL and email security", body: "Sectigo certificates, plus spam, phishing and malware filtering for email.", href: "/security" },
  { icon: KeyRound, title: "Two-factor sign-in and roles", body: "Protect nPanel with two-factor authentication and give each person only the access they need.", href: "/platform" },
  { icon: ShieldCheck, title: "Registered and licensed", body: "CA-licensed, KeNIC-accredited and registered with the ODPC as a data controller.", href: "/legal" },
  { icon: LifeBuoy, title: "24/7 for critical issues", body: "Critical incidents are supported around the clock by ticket or Zepo AI.", href: "/help" },
] as const;

/** Homepage section 11: verified security, infrastructure and reliability commitments. */
export function SecurityReliability() {
  return (
    <section aria-labelledby="reliability-heading" className="border-y border-border bg-muted/30 py-14 md:py-20">
      <div className="mx-auto max-w-7xl px-4 md:px-8">
        <div className="mx-auto mb-10 max-w-2xl text-center">
          <p className="type-label mb-2 text-primary">Security & reliability</p>
          <h2 id="reliability-heading" className="type-h2 text-balance">
            Commitments in writing, not just on the homepage.
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground md:text-base">
            Uptime, backups and response times are set out in our Service Level Agreement.
          </p>
        </div>
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {RELIABILITY.map(({ icon: Icon, title, body, href }) => (
            <li key={title}>
              <Link
                to={href}
                className="group flex h-full gap-4 rounded-3xl border border-border bg-card p-6 transition-colors hover:border-primary/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Icon className="size-5" aria-hidden />
                </span>
                <span>
                  <span className="block font-semibold group-hover:text-primary">{title}</span>
                  <span className="mt-1 block text-sm leading-relaxed text-muted-foreground">{body}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
