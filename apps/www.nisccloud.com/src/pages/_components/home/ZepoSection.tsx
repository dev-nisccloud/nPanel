import { Link } from "react-router-dom";
import { ArrowRight, FileText, Lightbulb, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button.tsx";
import { ZepoChatStory } from "@/components/artwork/npanel-stories/ai-stories.tsx";
import { PRODUCTS } from "@/lib/product-names.ts";

const MODES = [
  {
    icon: Lightbulb,
    title: "Answers and recommendations",
    body: "Ask about your domains, DNS, hosting and email, or work through a plan such as reviewing your pricing or defining your brand voice.",
  },
  {
    icon: FileText,
    title: "Generated content",
    body: "Email summaries, reply drafts, documents and images, ready for you to edit and use.",
  },
  {
    icon: ShieldCheck,
    title: "Actions you approve",
    body: "Zepo checks domain availability and prepares plans with prices. Nothing is bought or sent until you confirm.",
  },
] as const;

/** Homepage section 7: Zepo AI as the intelligence layer across nPanel. */
export default function ZepoSection() {
  return (
    <section aria-labelledby="zepo-heading" className="py-14 md:py-20">
      <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 md:px-8 lg:grid-cols-2 lg:gap-14">
        <div>
          <p className="type-label mb-2 text-primary">AI-powered automation</p>
          <h2 id="zepo-heading" className="type-h2 text-balance">
            Zepo AI works across everything you run on nPanel.
          </h2>
          <p className="mt-3 leading-relaxed text-muted-foreground">
            Zepo is not a separate chatbot. It is built into nPanel, knows your account and helps you decide, create and
            act, with you in control of every change.
          </p>
          <ul className="mt-6 space-y-4">
            {MODES.map(({ icon: Icon, title, body }) => (
              <li key={title} className="flex gap-4">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Icon className="size-5" aria-hidden />
                </span>
                <span>
                  <span className="block font-semibold">{title}</span>
                  <span className="mt-0.5 block text-sm leading-relaxed text-muted-foreground">{body}</span>
                </span>
              </li>
            ))}
          </ul>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
            <Button asChild className="h-11 gap-2 rounded-[10px] px-6 font-semibold">
              <Link to={PRODUCTS.zepo.href}>
                {PRODUCTS.zepo.cta}
                <ArrowRight className="size-4" aria-hidden />
              </Link>
            </Button>
            <Link to="/platform#zepo-ai" className="px-2 text-sm font-semibold underline-offset-4 hover:underline">
              Explore AI & Automation
            </Link>
          </div>
        </div>
        <div className="min-w-0">
          <ZepoChatStory />
        </div>
      </div>
    </section>
  );
}
