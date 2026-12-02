import { useId, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowRight, Check } from "lucide-react";
import { Button } from "@/components/ui/button.tsx";
import { PointerHighlight } from "@/components/ui/pointer-highlight.tsx";
import { cn } from "@/lib/utils.ts";
import { trackEvent } from "@/lib/track.ts";
import { GOALS } from "./goal-data.ts";
import { GoalCards, type GoalCardVariant } from "./goal-cards.tsx";

/** Homepage goal picker: four goals, each listing the products and services behind it. */
export default function GoalSelector({ cards = "list" }: { cards?: GoalCardVariant }) {
  const uid = useId();
  const reduceMotion = useReducedMotion();
  const [active, setActive] = useState(0);
  const listRef = useRef<HTMLDivElement>(null);
  const goal = GOALS[active];

  const selectGoal = (index: number, focus = false) => {
    setActive(index);
    trackEvent("goal_select", { goal: GOALS[index].label, goal_id: GOALS[index].id });
    const el = document.getElementById(`${uid}-tab-${index}`);
    if (focus) el?.focus({ preventScroll: true });
    if (el && listRef.current && listRef.current.scrollWidth > listRef.current.clientWidth) {
      const list = listRef.current;
      const target = el.offsetLeft - (list.clientWidth - el.offsetWidth) / 2;
      list.scrollTo({ left: Math.max(0, target), behavior: reduceMotion ? "auto" : "smooth" });
    }
  };

  return (
    <section id={cards === "list" ? "needs" : undefined} aria-labelledby={`${uid}-heading`} className="relative bg-background py-10 md:py-14">
      <div className="mx-auto max-w-7xl px-4 md:px-8">
        <div className="mb-5 text-center md:mb-6">
          <p className="type-label mb-2 text-primary">Start with your goal</p>
          <h2 id={`${uid}-heading`} className="type-h2 mx-auto max-w-2xl text-foreground">
            What do you want{" "}
            <PointerHighlight rectangleClassName="border-primary/50" pointerClassName="text-primary" containerClassName="inline-block align-baseline">
              <span className="text-primary">to do?</span>
            </PointerHighlight>
          </h2>
        </div>

        <div className="relative -mx-4 mb-6 px-4 md:mx-0 md:mb-8 md:px-0">
          <div
            ref={listRef}
            role="tablist"
            aria-label="Choose your goal"
            className="flex snap-x snap-mandatory gap-2.5 overflow-x-auto overscroll-x-contain scroll-px-4 pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:grid sm:grid-cols-2 sm:overflow-visible sm:pb-0 lg:grid-cols-4"
          >
            {GOALS.map((g, i) => {
              const isActive = active === i;
              const TabIcon = g.icon;
              return (
                <button
                  key={g.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  id={`${uid}-tab-${i}`}
                  aria-controls={`${uid}-panel`}
                  tabIndex={isActive ? 0 : -1}
                  onKeyDown={(event) => {
                    const next =
                      event.key === "ArrowRight" || event.key === "ArrowDown"
                        ? (i + 1) % GOALS.length
                        : event.key === "ArrowLeft" || event.key === "ArrowUp"
                          ? (i - 1 + GOALS.length) % GOALS.length
                          : event.key === "Home"
                            ? 0
                            : event.key === "End"
                              ? GOALS.length - 1
                              : null;
                    if (next !== null) {
                      event.preventDefault();
                      selectGoal(next, true);
                    }
                  }}
                  onClick={() => selectGoal(i)}
                  className={cn(
                    "group flex min-h-[64px] w-[76%] min-w-[76%] shrink-0 snap-center items-center gap-3 rounded-xl border px-3.5 py-2.5 text-left transition-[border-color,background-color,box-shadow] duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 xs:w-[68%] xs:min-w-[68%] sm:w-auto sm:min-w-0",
                    isActive
                      ? "border-primary bg-primary/[0.07] shadow-[0_14px_30px_-26px_rgb(2_132_199_/_0.8)]"
                      : "border-border bg-card hover:border-primary/45 hover:bg-primary/[0.03]",
                  )}
                >
                  <span
                    aria-hidden
                    className={cn(
                      "flex size-10 shrink-0 items-center justify-center rounded-xl transition-colors duration-200",
                      isActive ? "bg-primary text-white" : "bg-primary/10 text-primary",
                    )}
                  >
                    <TabIcon size={20} />
                  </span>
                  <span className="line-clamp-2 min-w-0 flex-1 text-sm font-bold leading-snug text-foreground">{g.label}</span>
                </button>
              );
            })}
          </div>
          <div aria-hidden className="pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-background to-transparent sm:hidden" />
          <div className="mt-3 flex items-center justify-center gap-3 sm:hidden">
            <div className="flex items-center gap-1.5" aria-hidden>
              {GOALS.map((g, i) => (
                <span
                  key={g.id}
                  className={cn("h-1.5 rounded-full transition-[width,background-color] duration-200", active === i ? "w-5 bg-primary" : "w-1.5 bg-border")}
                />
              ))}
            </div>
            <span className="text-[11px] text-muted-foreground">
              {active + 1} of {GOALS.length} · swipe for more
            </span>
          </div>
        </div>

        <div
          role="tabpanel"
          id={`${uid}-panel`}
          aria-labelledby={`${uid}-tab-${active}`}
          className="grid items-center gap-6 lg:min-h-[420px] lg:grid-cols-2 lg:gap-10"
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={`copy-${goal.id}`}
              initial={reduceMotion ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduceMotion ? { opacity: 1 } : { opacity: 0, y: -6 }}
              transition={{ duration: 0.22, ease: "easeOut" }}
              className="flex flex-col gap-5"
            >
              <div>
                <p className="type-label mb-2 text-primary">{goal.label}</p>
                <h3 className="type-h2 text-balance text-foreground">{goal.headline}</h3>
                <p className="mt-3 max-w-lg text-sm leading-relaxed text-muted-foreground md:text-base">{goal.subtext}</p>
              </div>
              <ul className="space-y-2.5">
                {goal.outcomes.map((outcome) => (
                  <li key={outcome} className="flex items-start gap-3 text-sm">
                    <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-primary/15 text-primary">
                      <Check className="size-3" aria-hidden />
                    </span>
                    {outcome}
                  </li>
                ))}
              </ul>
              <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
                <Button asChild className="cursor-pointer gap-1.5 px-5">
                  <Link to={goal.cta.href}>
                    {goal.cta.label}
                    <ArrowRight size={14} />
                  </Link>
                </Button>
                <Link to={goal.expert.href} className="px-1 text-sm font-semibold underline-offset-4 hover:underline">
                  {goal.expert.label}
                </Link>
              </div>
            </motion.div>
          </AnimatePresence>

          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={`services-${goal.id}`}
              initial={reduceMotion ? false : { opacity: 0, scale: 0.985 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={reduceMotion ? { opacity: 1 } : { opacity: 0, scale: 0.985 }}
              transition={{ duration: 0.25, ease: "easeOut" }}
            >
              <GoalCards goal={goal} variant={cards} />
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
