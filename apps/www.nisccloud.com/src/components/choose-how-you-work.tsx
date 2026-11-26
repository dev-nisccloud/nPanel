import { Link } from "react-router-dom";
import { ArrowRight, Check, Headset, SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button.tsx";
import { cn } from "@/lib/utils.ts";

type Path = {
  points: string[];
  cta: { label: string; href: string };
};

export type ChooseHowYouWorkProps = {
  /** Section heading id prefix; keep unique per page. */
  id?: string;
  heading?: string;
  intro?: string;
  selfService: Path;
  managed: Path;
  className?: string;
};

function CtaLink({ href, label, variant }: { href: string; label: string; variant: "default" | "outline" }) {
  const external = /^https?:/.test(href);
  return (
    <Button asChild variant={variant} className="mt-6 h-11 gap-2 self-start rounded-[10px] px-6 font-semibold">
      {external ? (
        <a href={href}>
          {label}
          <ArrowRight className="size-4" aria-hidden />
        </a>
      ) : (
        <Link to={href}>
          {label}
          <ArrowRight className="size-4" aria-hidden />
        </Link>
      )}
    </Button>
  );
}

/**
 * Self-service versus managed, side by side. Managed never replaces the self-service path:
 * both CTAs always lead somewhere that works without a sales call for the self-service side.
 */
export function ChooseHowYouWork({
  id = "how-you-work",
  heading = "Choose how you work",
  intro = "Every product works on its own. Add our experts whenever you want the work done for you.",
  selfService,
  managed,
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
        <div className="grid gap-5 md:grid-cols-2">
          <article className="flex flex-col rounded-3xl border border-border bg-card p-7">
            <span className="mb-5 flex size-11 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <SlidersHorizontal className="size-5" aria-hidden />
            </span>
            <h3 className="type-h3 font-semibold">Manage it yourself</h3>
            <p className="mt-2 text-sm text-muted-foreground">
              Access the technology, tools and controls you need to operate independently.
            </p>
            <ul className="mt-5 flex-1 space-y-2.5">
              {selfService.points.map((point) => (
                <li key={point} className="flex items-start gap-3 text-sm">
                  <Check className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
                  {point}
                </li>
              ))}
            </ul>
            <CtaLink href={selfService.cta.href} label={selfService.cta.label} variant="default" />
          </article>
          <article className="flex flex-col rounded-3xl border border-border bg-brand-midnight p-7 text-white">
            <span className="mb-5 flex size-11 items-center justify-center rounded-2xl bg-white/10 text-[#7fd0ff]">
              <Headset className="size-5" aria-hidden />
            </span>
            <h3 className="type-h3 font-semibold">Let our experts manage it</h3>
            <p className="mt-2 text-sm text-white/75">
              Extend your capabilities with professional execution, ongoing management and specialized support.
            </p>
            <ul className="mt-5 flex-1 space-y-2.5">
              {managed.points.map((point) => (
                <li key={point} className="flex items-start gap-3 text-sm text-white/90">
                  <Check className="mt-0.5 size-4 shrink-0 text-[#7fd0ff]" aria-hidden />
                  {point}
                </li>
              ))}
            </ul>
            <CtaLink href={managed.cta.href} label={managed.cta.label} variant="outline" />
          </article>
        </div>
      </div>
    </section>
  );
}
