import { Link } from "react-router-dom";
import { ArrowRight, Check, Lock, Search, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils.ts";
import { trackEvent } from "@/lib/track.ts";
import type { Goal, GoalService, ServiceKind } from "./goal-data.ts";

export type GoalCardVariant = "list" | "bento" | "bento-prices" | "flow" | "previews" | "icons" | "expand";

export const GOAL_CARD_VARIANTS: { id: GoalCardVariant; label: string; note: string }[] = [
  { id: "bento-prices", label: "Bento grid with a featured product and price line", note: "One large card for the lead product of the goal, smaller tiles around it, and a price line on each product." },
  { id: "bento", label: "Bento grid with a featured product", note: "Same bento layout without the price line." },
  { id: "flow", label: "Connected flow", note: "Numbered steps joined by a line, so the products read as one journey." },
  { id: "previews", label: "Live mini-previews", note: "Each card carries a tiny nPanel-style preview of what the product does." },
  { id: "icons", label: "Icon cards with price line and a managed row", note: "Compact product tiles; managed services sit in their own row underneath." },
  { id: "expand", label: "Hover-expand stack", note: "Slim rows that open on hover or keyboard focus to show the detail and the action." },
  { id: "list", label: "Current list", note: "The list on the homepage today." },
];

const track = (goal: Goal, s: GoalService) => trackEvent("goal_action_click", { goal_id: goal.id, action: s.label, href: s.href });

function Tag({ tag }: { tag: GoalService["tag"] }) {
  if (!tag) return null;
  return (
    <span
      className={cn(
        "rounded-full px-2 py-0.5 text-[10px] font-semibold",
        tag === "Managed" ? "bg-foreground/[0.06] text-muted-foreground" : "bg-brand-orange/15 text-[#b9411f] dark:text-brand-orange",
      )}
    >
      {tag}
    </span>
  );
}

/** Prices live in the catalogue and are shown on each product page, never hardcoded here. */
function PriceLine({ service }: { service: GoalService }) {
  if (service.tag === "Managed") return <span className="text-[11px] font-medium text-muted-foreground">Quoted to your scope</span>;
  if (service.tag === "Coming soon") return <span className="text-[11px] font-medium text-muted-foreground">Not yet available</span>;
  if (service.kind === "mcp") return <span className="text-[11px] font-medium text-muted-foreground">For Nisc Cloud mailboxes</span>;
  return (
    <Link to={service.href} className="text-[11px] font-semibold text-primary hover:underline">
      {service.kind === "domain" ? "View prices" : "View plans"}
    </Link>
  );
}

function IconTile({ service, size = "md" }: { service: GoalService; size?: "md" | "lg" }) {
  const Icon = service.icon;
  return (
    <span
      className={cn(
        "flex shrink-0 items-center justify-center bg-primary/10 text-primary",
        size === "lg" ? "size-12 rounded-2xl" : "size-9 rounded-xl",
      )}
    >
      <Icon size={size === "lg" ? 22 : 16} />
    </span>
  );
}

function ListCards({ goal }: { goal: Goal }) {
  return (
    <div className="rounded-3xl border border-border bg-muted/30 p-3 sm:p-4">
      <ul className="grid gap-2">
        {goal.services.map((s) => (
          <li key={s.label}>
            <Link
              to={s.href}
              onClick={() => track(goal, s)}
              className="group flex w-full items-center gap-3 rounded-2xl border border-border/70 bg-card px-4 py-3 text-left transition-colors hover:border-primary/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <IconTile service={s} />
              <span className="min-w-0 flex-1">
                <span className="flex flex-wrap items-center gap-2 text-sm font-semibold text-foreground group-hover:text-primary">
                  {s.label}
                  <Tag tag={s.tag} />
                </span>
                <span className="mt-0.5 block text-xs text-muted-foreground">{s.desc}</span>
              </span>
              <ArrowRight size={14} className="shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

function BentoCards({ goal, prices }: { goal: Goal; prices: boolean }) {
  const [lead, ...rest] = goal.services;
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <Link
        to={lead.href}
        onClick={() => track(goal, lead)}
        className="group relative overflow-hidden rounded-3xl border border-primary/30 bg-linear-to-br from-primary/15 via-card to-card p-6 transition-shadow hover:shadow-[0_24px_60px_-34px_rgb(56_182_255_/_0.9)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary sm:col-span-2"
      >
        <div aria-hidden className="absolute -right-10 -top-10 size-40 rounded-full bg-primary/20 blur-3xl" />
        <div className="relative flex items-start gap-4">
          <IconTile service={lead} size="lg" />
          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-primary">Start here</p>
            <h4 className="mt-1 text-lg font-semibold text-foreground">{lead.label}</h4>
            <p className="mt-1 text-sm text-muted-foreground">{lead.desc}</p>
            {prices && (
              <p className="mt-3">
                <PriceLine service={lead} />
              </p>
            )}
          </div>
        </div>
        <span className="relative mt-5 inline-flex items-center gap-1.5 rounded-[10px] bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground">
          {lead.cta}
          <ArrowRight size={14} className="transition-transform group-hover:translate-x-0.5" />
        </span>
      </Link>
      {rest.map((s, i) => (
        <Link
          key={s.label}
          to={s.href}
          onClick={() => track(goal, s)}
          className={cn(
            "group flex flex-col gap-3 rounded-3xl border border-border bg-card p-4 transition-colors hover:border-primary/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
            rest.length % 2 === 1 && i === rest.length - 1 && "sm:col-span-2",
          )}
        >
          <div className="flex items-center justify-between gap-2">
            <IconTile service={s} />
            <Tag tag={s.tag} />
          </div>
          <div>
            <p className="text-sm font-semibold text-foreground group-hover:text-primary">{s.label}</p>
            <p className="mt-0.5 text-xs text-muted-foreground">{s.desc}</p>
          </div>
          {prices && (
            <div className="mt-auto">
              <PriceLine service={s} />
            </div>
          )}
        </Link>
      ))}
    </div>
  );
}

function FlowCards({ goal }: { goal: Goal }) {
  return (
    <ol className="relative rounded-3xl border border-border bg-card p-4 sm:p-5">
      {goal.services.map((s, i) => {
        const last = i === goal.services.length - 1;
        return (
          <li key={s.label} className="relative">
            {!last && <span aria-hidden className="absolute left-[19px] top-11 h-[calc(100%-2.25rem)] w-px bg-linear-to-b from-primary/60 to-primary/10" />}
            <Link
              to={s.href}
              onClick={() => track(goal, s)}
              className="group flex items-start gap-4 rounded-2xl p-2 transition-colors hover:bg-primary/[0.05] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <span className="relative z-10 flex size-[38px] shrink-0 items-center justify-center rounded-full border-2 border-primary/40 bg-background text-sm font-bold text-primary transition-colors group-hover:border-primary group-hover:bg-primary group-hover:text-primary-foreground">
                {i + 1}
              </span>
              <span className="min-w-0 flex-1 pt-1">
                <span className="flex flex-wrap items-center gap-2 text-sm font-semibold text-foreground">
                  <s.icon size={15} className="text-primary" />
                  {s.label}
                  <Tag tag={s.tag} />
                </span>
                <span className="mt-0.5 block text-xs text-muted-foreground">{s.desc}</span>
              </span>
              <span className="mt-1.5 hidden shrink-0 items-center gap-1 text-xs font-semibold text-primary opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100 sm:flex">
                {s.cta}
                <ArrowRight size={12} />
              </span>
            </Link>
          </li>
        );
      })}
    </ol>
  );
}

function Bar({ w, tone = "muted" }: { w: string; tone?: "muted" | "primary" }) {
  return <span className={cn("block h-1.5 rounded-full", tone === "primary" ? "bg-primary/70" : "bg-foreground/10")} style={{ width: w }} />;
}

/** Tiny generic interface sketches; no customer data. */
function MiniPreview({ kind }: { kind: ServiceKind }) {
  const frame = "flex h-[74px] flex-col justify-center gap-1.5 rounded-xl border border-border/70 bg-background/80 px-3";
  switch (kind) {
    case "domain":
      return (
        <div className={frame}>
          <div className="flex items-center gap-1.5 rounded-md border border-border bg-card px-2 py-1 text-[10px] text-muted-foreground">
            <Search size={10} /> yourbusiness<span className="font-semibold text-foreground">.co.ke</span>
          </div>
          <span className="inline-flex w-fit items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[9px] font-semibold text-emerald-700 dark:text-emerald-300">
            <Check size={9} /> Available
          </span>
        </div>
      );
    case "hosting":
    case "wordpress":
    case "server":
      return (
        <div className={frame}>
          <div className="flex items-center justify-between text-[10px]">
            <span className="font-semibold text-foreground">{kind === "server" ? "web-01" : kind === "wordpress" ? "WordPress" : "yourbusiness.com"}</span>
            <span className="rounded-full bg-emerald-500/15 px-1.5 text-[9px] font-semibold text-emerald-700 dark:text-emerald-300">Running</span>
          </div>
          <Bar w="72%" tone="primary" />
          <Bar w="46%" />
        </div>
      );
    case "mail":
      return (
        <div className={frame}>
          {["hello@", "sales@", "accounts@"].map((m, i) => (
            <div key={m} className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
              <span className={cn("size-1.5 rounded-full", i === 0 ? "bg-primary" : "bg-foreground/20")} />
              {m}yourbusiness.com
            </div>
          ))}
        </div>
      );
    case "ssl":
      return (
        <div className={frame}>
          <div className="flex items-center gap-1.5 rounded-md border border-border bg-card px-2 py-1 text-[10px]">
            <Lock size={10} className="text-emerald-600" /> https://yourbusiness.com
          </div>
          <Bar w="60%" />
        </div>
      );
    case "seo":
      return (
        <div className={cn(frame, "flex-row items-center gap-3")}>
          <span className="relative flex size-11 shrink-0 items-center justify-center rounded-full text-[11px] font-bold text-foreground" style={{ background: "conic-gradient(var(--color-primary) 0 78%, rgb(127 127 127 / 0.15) 78% 100%)" }}>
            <span className="absolute inset-[4px] rounded-full bg-background" />
            <span className="relative">78</span>
          </span>
          <div className="flex flex-1 flex-col gap-1.5">
            <Bar w="90%" tone="primary" />
            <Bar w="64%" />
            <Bar w="40%" />
          </div>
        </div>
      );
    case "campaign":
    case "ads":
    case "social":
      return (
        <div className={cn(frame, "flex-row items-end gap-1.5 pb-3")}>
          {[38, 52, 44, 66, 58, 80, 72].map((h, i) => (
            <span key={i} className={cn("flex-1 rounded-sm", i === 5 ? "bg-primary" : "bg-primary/25")} style={{ height: `${h}%` }} />
          ))}
        </div>
      );
    case "chat":
      return (
        <div className={frame}>
          <span className="ml-auto w-fit rounded-lg rounded-br-sm bg-primary px-2 py-0.5 text-[9px] text-primary-foreground">Renew my domain?</span>
          <span className="flex w-fit items-center gap-1 rounded-lg rounded-bl-sm bg-foreground/[0.07] px-2 py-0.5 text-[9px] text-foreground">
            <Sparkles size={9} className="text-primary" /> Plan ready for approval
          </span>
        </div>
      );
    case "mcp":
      return (
        <div className={cn(frame, "flex-row items-center justify-center gap-2 text-[10px] font-semibold")}>
          <span className="rounded-md border border-border bg-card px-2 py-1">Mailbox</span>
          <span className="h-px w-6 bg-primary" />
          <span className="rounded-md border border-primary/40 bg-primary/10 px-2 py-1 text-primary">MCP</span>
          <span className="h-px w-6 bg-primary" />
          <span className="rounded-md border border-border bg-card px-2 py-1">AI</span>
        </div>
      );
    case "builder":
    case "design":
      return (
        <div className={frame}>
          <Bar w="40%" tone="primary" />
          <div className="grid grid-cols-3 gap-1">
            <span className="h-5 rounded bg-foreground/10" />
            <span className="h-5 rounded bg-foreground/10" />
            <span className="h-5 rounded bg-foreground/10" />
          </div>
        </div>
      );
    case "team":
      return (
        <div className={cn(frame, "flex-row items-center gap-1")}>
          {["A", "B", "C", "D"].map((l, i) => (
            <span key={l} className={cn("flex size-7 items-center justify-center rounded-full border-2 border-background text-[10px] font-bold", i === 0 ? "bg-primary text-primary-foreground" : "bg-foreground/10 text-foreground", i > 0 && "-ml-2")}>
              {l}
            </span>
          ))}
          <span className="ml-2 text-[10px] text-muted-foreground">4 client workspaces</span>
        </div>
      );
  }
}

function PreviewCards({ goal }: { goal: Goal }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {goal.services.map((s, i) => (
        <Link
          key={s.label}
          to={s.href}
          onClick={() => track(goal, s)}
          className={cn(
            "group flex flex-col gap-3 rounded-3xl border border-border bg-card p-3 transition-[border-color,transform] hover:-translate-y-0.5 hover:border-primary/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
            goal.services.length % 2 === 1 && i === goal.services.length - 1 && "sm:col-span-2",
          )}
        >
          <MiniPreview kind={s.kind} />
          <div className="px-1 pb-1">
            <p className="flex flex-wrap items-center gap-2 text-sm font-semibold text-foreground group-hover:text-primary">
              {s.label}
              <Tag tag={s.tag} />
            </p>
            <p className="mt-0.5 text-xs text-muted-foreground">{s.desc}</p>
          </div>
        </Link>
      ))}
    </div>
  );
}

function IconCards({ goal }: { goal: Goal }) {
  const own = goal.services.filter((s) => s.tag !== "Managed");
  const managed = goal.services.filter((s) => s.tag === "Managed");
  return (
    <div className="space-y-3">
      <div className="grid gap-2 sm:grid-cols-2">
        {own.map((s) => (
          <div key={s.label} className="flex gap-2.5 rounded-2xl border border-border bg-card p-3">
            <IconTile service={s} />
            <div className="min-w-0 flex-1">
              <p className="flex flex-wrap items-center gap-1.5 text-sm font-semibold leading-snug text-foreground">
                {s.label}
                <Tag tag={s.tag} />
              </p>
              <p className="mt-0.5 line-clamp-2 text-xs leading-snug text-muted-foreground">{s.desc}</p>
              <div className="mt-1.5 flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
                <PriceLine service={s} />
                <Link
                  to={s.href}
                  onClick={() => track(goal, s)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                  {s.cta}
                  <ArrowRight size={12} />
                </Link>
              </div>
            </div>
          </div>
        ))}
      </div>
      {managed.length > 0 && (
        <div className="rounded-2xl border border-dashed border-border bg-muted/30 px-3 py-2.5">
          <p className="mb-2 text-xs font-semibold text-muted-foreground">Or let our experts do it</p>
          <div className="flex flex-wrap gap-2">
            {managed.map((s) => (
              <Link
                key={s.label}
                to={s.href}
                onClick={() => track(goal, s)}
                className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1.5 text-xs font-semibold text-foreground transition-colors hover:border-primary/40 hover:text-primary"
              >
                <s.icon size={13} className="text-primary" />
                {s.label}
                <ArrowRight size={12} />
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function ExpandCards({ goal }: { goal: Goal }) {
  return (
    <ul className="grid gap-2">
      {goal.services.map((s) => (
        <li key={s.label}>
          <Link
            to={s.href}
            onClick={() => track(goal, s)}
            className="group block rounded-2xl border border-border bg-card px-4 py-3 transition-[border-color,background-color,box-shadow] hover:border-primary/40 hover:bg-primary/[0.04] hover:shadow-[0_18px_40px_-30px_rgb(56_182_255_/_0.8)] focus-visible:border-primary/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <span className="flex items-center gap-3">
              <IconTile service={s} />
              <span className="flex min-w-0 flex-1 flex-wrap items-center gap-2 text-sm font-semibold text-foreground">
                {s.label}
                <Tag tag={s.tag} />
              </span>
              <ArrowRight size={14} className="shrink-0 -rotate-45 text-muted-foreground transition-transform group-hover:rotate-0 group-hover:text-primary group-focus-visible:rotate-0" />
            </span>
            <span className="grid grid-rows-[0fr] transition-[grid-template-rows] duration-300 group-hover:grid-rows-[1fr] group-focus-visible:grid-rows-[1fr] [@media(hover:none)]:grid-rows-[1fr]">
              <span className="overflow-hidden">
                <span className="flex flex-wrap items-center justify-between gap-2 pl-12 pt-2">
                  <span className="text-xs text-muted-foreground">{s.desc}</span>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-primary">
                    {s.cta}
                    <ArrowRight size={12} />
                  </span>
                </span>
              </span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function GoalCards({ goal, variant }: { goal: Goal; variant: GoalCardVariant }) {
  switch (variant) {
    case "bento":
      return <BentoCards goal={goal} prices={false} />;
    case "bento-prices":
      return <BentoCards goal={goal} prices />;
    case "flow":
      return <FlowCards goal={goal} />;
    case "previews":
      return <PreviewCards goal={goal} />;
    case "icons":
      return <IconCards goal={goal} />;
    case "expand":
      return <ExpandCards goal={goal} />;
    default:
      return <ListCards goal={goal} />;
  }
}
