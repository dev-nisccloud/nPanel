import Navbar from "@/pages/_components/Navbar.tsx";
import GoalSelector from "@/pages/_components/home/GoalSelector.tsx";
import { GOAL_CARD_VARIANTS } from "@/pages/_components/home/goal-cards.tsx";

/** Development-only: every service-card design for the homepage goal section, for the owner to choose. */
export default function GoalCardsPreviewPage() {
  return (
    <div className="min-h-screen bg-background pt-16 text-foreground">
      <Navbar />
      <header className="border-b border-border px-4 py-10 md:px-8">
        <div className="mx-auto max-w-7xl">
          <p className="type-label mb-2 text-primary">Design samples</p>
          <h1 className="type-h1">Service cards for "What do you want to do?"</h1>
          <p className="mt-3 max-w-3xl text-muted-foreground">
            Each option below is the real section with a different card design. Switch the goal tabs inside each one to
            compare. Price lines are placeholders; the final version loads live prices from the catalogue.
          </p>
          <nav aria-label="Options" className="mt-6 flex flex-wrap gap-2">
            {GOAL_CARD_VARIANTS.map((v, i) => (
              <a key={v.id} href={`#option-${v.id}`} className="rounded-full border border-border bg-card px-3 py-1.5 text-sm font-semibold hover:border-primary/40 hover:text-primary">
                {i + 1}. {v.label}
              </a>
            ))}
          </nav>
        </div>
      </header>
      {GOAL_CARD_VARIANTS.map((v, i) => (
        <section key={v.id} id={`option-${v.id}`} className="scroll-mt-20 border-b-4 border-primary/20">
          <div className="mx-auto max-w-7xl px-4 pt-10 md:px-8">
            <p className="inline-flex items-center gap-2 rounded-full bg-primary px-3 py-1 text-sm font-bold text-primary-foreground">
              Option {i + 1}: {v.label}
            </p>
            <p className="mt-2 text-sm text-muted-foreground">{v.note}</p>
          </div>
          <GoalSelector cards={v.id} />
        </section>
      ))}
    </div>
  );
}
