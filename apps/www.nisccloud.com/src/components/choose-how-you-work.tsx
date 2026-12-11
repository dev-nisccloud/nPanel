import { Link } from "react-router-dom";
import type { LucideIcon } from "lucide-react";
import { ArrowRight, Check, Headset, Minus, SlidersHorizontal, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button.tsx";
import { cn } from "@/lib/utils.ts";

type Path = {
  points: string[];
  cta: { label: string; href: string };
};

/** One product row: what each way of working means for it today, or null where it is not offered. */
export type ModeAvailability = {
  product: string;
  href: string;
  selfService: string | null;
  autopilot: string | null;
  managed: string | null;
};

export type ChooseHowYouWorkProps = {
  /** Section heading id prefix; keep unique per page. */
  id?: string;
  heading?: string;
  intro?: string;
  selfService: Path;
  autopilot: Path & { note: string };
  managed: Path;
  availability: ModeAvailability[];
  professional: { label: string; href: string };
  className?: string;
};

function CtaLink({ href, label, variant }: { href: string; label: string; variant: "default" | "outline" }) {
  return (
    <Button asChild variant={variant} className="mt-6 h-11 gap-2 self-start rounded-[10px] px-6 font-semibold">
      <Link to={href}>
        {label}
        <ArrowRight className="size-4" aria-hidden />
      </Link>
    </Button>
  );
}

function WayCard({
  icon: Icon,
  title,
  lead,
  path,
  note,
  dark,
}: {
  icon: LucideIcon;
  title: string;
  lead: string;
  path: Path;
  note?: string;
  dark?: boolean;
}) {
  return (
    <article
      className={cn(
        "flex flex-col rounded-3xl border p-7",
        dark ? "border-border bg-brand-midnight text-white" : "border-border bg-card",
      )}
    >
      <span
        className={cn(
          "mb-5 flex size-11 items-center justify-center rounded-2xl",
          dark ? "bg-white/10 text-[#7fd0ff]" : "bg-primary/10 text-primary",
        )}
      >
        <Icon className="size-5" aria-hidden />
      </span>
      <h3 className="type-h3 font-semibold">{title}</h3>
      <p className={cn("mt-2 text-sm", dark ? "text-white/75" : "text-muted-foreground")}>{lead}</p>
      <ul className="mt-5 flex-1 space-y-2.5">
        {path.points.map((point) => (
          <li key={point} className={cn("flex items-start gap-3 text-sm", dark && "text-white/90")}>
            <Check className={cn("mt-0.5 size-4 shrink-0", dark ? "text-[#7fd0ff]" : "text-primary")} aria-hidden />
            {point}
          </li>
        ))}
      </ul>
      {note ? <p className="mt-4 text-xs leading-relaxed text-muted-foreground">{note}</p> : null}
      <CtaLink href={path.cta.href} label={path.cta.label} variant={dark ? "outline" : "default"} />
    </article>
  );
}

function Cell({ value }: { value: string | null }) {
  if (!value) {
    return (
      <span className="inline-flex items-center gap-1.5 text-muted-foreground">
        <Minus className="size-3.5" aria-hidden />
        <span className="sr-only">Not offered</span>
      </span>
    );
  }
  return <span className="text-foreground/85">{value}</span>;
}

/**
 * Self-service, AI Autopilot and expert-managed side by side, with what each mode covers per product.
 * Products only list a mode where the platform supports it today.
 */
export function ChooseHowYouWork({
  id = "how-you-work",
  heading = "Three ways to work",
  intro = "Use each product yourself, let AI and automation take the repetitive work where a product supports it, or hand it to our experts.",
  selfService,
  autopilot,
  managed,
  availability,
  professional,
  className,
}: ChooseHowYouWorkProps) {
  return (
    <section id={id} aria-labelledby={`${id}-heading`} className={cn("scroll-mt-24 py-14 md:py-20", className)}>
      <div className="mx-auto max-w-7xl px-4 md:px-8">
        <div className="mx-auto mb-10 max-w-2xl text-center">
          <h2 id={`${id}-heading`} className="type-h2 text-balance">
            {heading}
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground md:text-base">{intro}</p>
        </div>
        <div className="grid gap-5 lg:grid-cols-3">
          <WayCard icon={SlidersHorizontal} title="Self-service" lead="Take control of your technology using nPanel." path={selfService} />
          <WayCard
            icon={Sparkles}
            title="AI Autopilot"
            lead="Delegate supported tasks and automate repetitive workflows using AI and authorized automation."
            path={autopilot}
            note={autopilot.note}
          />
          <WayCard
            icon={Headset}
            title="Expert-managed"
            lead="Access professional management, execution and specialized expertise."
            path={managed}
            dark
          />
        </div>

        <div className="mt-8 overflow-x-auto rounded-3xl border border-border bg-card">
          <table className="w-full min-w-[720px] border-collapse text-left text-sm">
            <caption className="sr-only">Ways of working available for each product</caption>
            <thead>
              <tr className="border-b border-border">
                <th scope="col" className="p-4 font-semibold">Product</th>
                <th scope="col" className="p-4 font-semibold">Self-service</th>
                <th scope="col" className="p-4 font-semibold">AI Autopilot</th>
                <th scope="col" className="p-4 font-semibold">Expert-managed</th>
              </tr>
            </thead>
            <tbody>
              {availability.map((row) => (
                <tr key={row.product} className="border-b border-border/60 last:border-0">
                  <th scope="row" className="p-4 font-semibold">
                    <Link to={row.href} className="hover:text-primary hover:underline">
                      {row.product}
                    </Link>
                  </th>
                  <td className="p-4"><Cell value={row.selfService} /></td>
                  <td className="p-4"><Cell value={row.autopilot} /></td>
                  <td className="p-4"><Cell value={row.managed} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-5 text-center text-sm text-muted-foreground">
          Need something built?{" "}
          <Link to={professional.href} className="font-semibold text-primary hover:underline">
            {professional.label}
          </Link>
        </p>
      </div>
    </section>
  );
}
