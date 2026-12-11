import type { CSSProperties } from "react";
import { motion, useReducedMotion } from "motion/react";
import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button.tsx";
import { BRAND } from "@/lib/brand.ts";
import { trackEvent } from "@/lib/track.ts";
import { ClientLogoStrip } from "../ClientLogoStrip.tsx";
import { HeroCredentials } from "../HeroCredentials.tsx";

const HERO_TOKENS = {
  "--foreground": "#ffffff",
  "--muted-foreground": "rgb(255 255 255 / 0.78)",
  "--border": "rgb(255 255 255 / 0.14)",
  "--card": "rgb(255 255 255 / 0.06)",
} as CSSProperties;

export default function HomeHero() {
  const reduceMotion = useReducedMotion() ?? false;
  const rise = (delay: number, y = 16) => ({
    initial: reduceMotion ? false : { opacity: 0, y },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.6, delay },
  });

  return (
    <section
      id="hero"
      aria-labelledby="hero-heading"
      className="hero-bg relative isolate overflow-hidden pt-28 text-foreground md:pt-32"
      style={HERO_TOKENS}
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 opacity-[0.07] [mask-image:radial-gradient(ellipse_75%_65%_at_50%_35%,black,transparent)]"
        style={{ backgroundImage: "radial-gradient(#ffffff 1px, transparent 1px)", backgroundSize: "26px 26px" }}
      />

      <div className="mx-auto flex max-w-7xl flex-col items-center px-4 text-center md:px-8">
        <HeroCredentials className="border-white/10 bg-white/[0.06] text-white/85" />

        <h1 id="hero-heading" className="type-display mb-6 w-full text-foreground max-[360px]:text-[2.375rem]">
          Get online. Reach more customers.{" "}
          <span className="bg-linear-to-r from-[#7fd0ff] via-[#38b6ff] to-brand-orange bg-clip-text text-transparent">
            Do more with AI.
          </span>
        </h1>

        <motion.p {...rise(0.1)} className="mb-4 max-w-3xl text-lg leading-relaxed text-muted-foreground md:text-xl">
          Host your websites, run your business email, power your marketing and automate everyday work, all from one
          powerful platform built to grow your business.
        </motion.p>
        <motion.p {...rise(0.13)} className="mb-9 max-w-3xl text-base font-medium text-foreground md:text-lg">
          Take control yourself, put AI to work or access on-demand expertise.
        </motion.p>

        <motion.div {...rise(0.16)} className="mb-6 flex w-full flex-col justify-center gap-3 sm:w-auto sm:flex-row">
          <Button
            asChild
            size="lg"
            className="cursor-pointer gap-2 rounded-[10px] bg-white px-7 text-[15px] font-semibold text-[#02070a] shadow-lg shadow-black/15 hover:bg-white/90"
          >
            <Link to="/pricing" onClick={() => trackEvent("hero_get_started_click")}>
              Get Started
              <ArrowRight size={15} aria-hidden />
            </Link>
          </Button>
          <Button
            asChild
            size="lg"
            variant="outline"
            className="cursor-pointer gap-2 rounded-[10px] border-white/25 bg-transparent px-7 text-[15px] font-semibold text-white hover:bg-white/10 hover:text-white dark:border-white/25 dark:bg-transparent dark:hover:bg-white/10"
          >
            <a href="#products" onClick={() => trackEvent("hero_explore_products_click")}>
              Explore Products
            </a>
          </Button>
        </motion.div>

        <motion.p {...rise(0.22)} className="text-sm font-medium text-muted-foreground">
          {BRAND.audience}
        </motion.p>
      </div>

      <motion.div {...rise(0.3)} className="mx-auto mt-14 max-w-6xl px-4 pb-14 md:mt-16 md:px-8 md:pb-16">
        <ClientLogoStrip variant="white" />
      </motion.div>
    </section>
  );
}
