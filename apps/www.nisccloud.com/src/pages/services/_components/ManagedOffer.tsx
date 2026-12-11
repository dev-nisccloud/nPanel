import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button.tsx";

export type ManagedOfferProps = {
  label: string;
  headline: string;
  body: string;
  steps: { title: string; body: string }[];
  contactHref: string;
  note: string;
};

/** Optional expert-run delivery for a self-service product. Anchored at `#managed`. */
export function ManagedOffer({ label, headline, body, steps, contactHref, note }: ManagedOfferProps) {
  return (
    <section id="managed" aria-labelledby="managed-heading" className="scroll-mt-24 bg-foreground px-4 py-16 text-background md:px-8 md:py-20">
      <div className="mx-auto max-w-7xl">
        <p className="type-label text-primary">{label}</p>
        <h2 id="managed-heading" className="type-h2 mt-3 max-w-3xl text-balance">
          {headline}
        </h2>
        <p className="mt-4 max-w-2xl text-lg leading-relaxed text-background/75">{body}</p>
        <ol className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
          {steps.map((step, i) => (
            <li key={step.title} className="rounded-2xl border border-background/15 bg-background/5 p-6">
              <span className="flex size-10 items-center justify-center rounded-full border-2 border-primary/50 font-bold text-primary">{i + 1}</span>
              <h3 className="mt-4 text-lg font-semibold">{step.title}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-background/75">{step.body}</p>
            </li>
          ))}
        </ol>
        <div className="mt-8 flex flex-col items-start gap-3 sm:flex-row sm:items-center">
          <Button asChild size="lg" className="min-h-12 gap-2 rounded-2xl px-8 font-bold">
            <a href={contactHref}>
              Talk to our team <ArrowRight className="size-4" aria-hidden />
            </a>
          </Button>
          <p className="text-sm text-background/70">{note}</p>
        </div>
      </div>
    </section>
  );
}
