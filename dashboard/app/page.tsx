import Link from "next/link";
import { CaseCard } from "@/components/cases/CaseCard";
import { CASE_STUDIES, getCaseBySlug } from "@/lib/cases";
import { CROSS_CUTTING_STANDARDS } from "@/lib/constants";

export default function HomePage() {
  const featured = getCaseBySlug("market-making")!;
  const others = CASE_STUDIES.filter((c) => c.slug !== "market-making");
  const completed = CASE_STUDIES.filter((c) => c.status === "complete").length;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-10">
      <header className="max-w-2xl animate-fade-up">
        <p className="font-mono text-[10px] uppercase tracking-[0.32em] text-copper">
          Research replication portfolio
        </p>
        <h1 className="mt-3 font-display text-4xl font-normal tracking-tight text-ink sm:text-5xl">
          Quant case studies
        </h1>
        <p className="mt-4 text-base leading-relaxed text-stone">
          Desk-style mandates with visible methodology, interactive models, distributional
          validation, and honest limitations — built for reviewers who do this for a living.
        </p>
        <dl className="mt-8 flex flex-wrap gap-8 font-mono text-xs">
          <div>
            <dt className="text-stone">Briefs</dt>
            <dd className="mt-1 text-2xl tabular-nums text-ink">{CASE_STUDIES.length}</dd>
          </div>
          <div>
            <dt className="text-stone">Complete</dt>
            <dd className="mt-1 text-2xl tabular-nums text-copper">{completed}</dd>
          </div>
        </dl>
      </header>

      <section className="mt-14 animate-fade-up" style={{ animationDelay: "80ms" }}>
        <div className="flex items-end justify-between gap-4">
          <h2 className="font-display text-2xl text-ink">Featured</h2>
          <Link
            href="/cases/market-making"
            className="text-sm font-medium text-copper hover:underline underline-offset-4"
          >
            Open simulator →
          </Link>
        </div>
        <div className="mt-5 overflow-hidden rounded-2xl border border-copper/20 bg-gradient-to-br from-paper-elevated via-paper-elevated to-copper/[0.05] shadow-[var(--shadow-card)]">
          <div className="grid lg:grid-cols-[1fr_auto]">
            <div className="p-6 sm:p-8">
              <span className="font-mono text-[10px] uppercase tracking-widest text-copper">
                Brief 01 · Complete
              </span>
              <h3 className="mt-2 font-display text-2xl text-ink sm:text-3xl">
                {featured.title}
              </h3>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-stone">
                {featured.objective}
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link href="/cases/market-making" className="btn-primary">
                  Explore case study
                </Link>
                <a href="/reports/market_making.pdf" className="btn-secondary" download>
                  Download PDF
                </a>
              </div>
            </div>
            <div className="hidden border-l border-copper/10 bg-parchment/50 px-8 py-8 lg:flex lg:flex-col lg:justify-center">
              <p className="font-mono text-[10px] uppercase tracking-widest text-stone">
                Includes
              </p>
              <ul className="mt-3 space-y-2 text-sm text-ink-muted">
                <li>Live AS vs naive simulator</li>
                <li>10k-session Monte Carlo</li>
                <li>Bootstrap validation</li>
                <li>LaTeX research report</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section className="mt-14 animate-fade-up" style={{ animationDelay: "120ms" }}>
        <h2 className="font-display text-2xl text-ink">Other briefs</h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {others.map((study) => (
            <CaseCard key={study.slug} study={study} />
          ))}
        </div>
      </section>

      <section
        className="mt-16 rounded-xl border border-ink/[0.08] bg-paper-elevated/80 p-6 sm:p-8 animate-fade-up"
        style={{ animationDelay: "160ms" }}
      >
        <div className="flex items-end justify-between gap-4">
          <h2 className="font-display text-xl text-ink">Cross-cutting standards</h2>
          <Link href="/standards" className="text-sm text-copper hover:underline underline-offset-4">
            Read all →
          </Link>
        </div>
        <ul className="mt-5 grid gap-5 sm:grid-cols-2">
          {CROSS_CUTTING_STANDARDS.map((s) => (
            <li key={s.title} className="text-sm">
              <span className="font-medium text-ink">{s.title}</span>
              <p className="mt-1.5 leading-relaxed text-stone">{s.body}</p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
