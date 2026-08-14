import Link from "next/link";
import { CROSS_CUTTING_STANDARDS } from "@/lib/constants";

export default function StandardsPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-10">
      <Link
        href="/"
        className="text-sm text-stone hover:text-copper transition-colors"
      >
        ← Overview
      </Link>
      <header className="mt-6 border-b border-ink/10 pb-8">
        <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-copper">
          Applies to every brief
        </p>
        <h1 className="mt-2 font-display text-3xl text-ink">
          Cross-cutting standards
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-stone">
          From{" "}
          <code className="rounded bg-ink/5 px-1.5 py-0.5 font-mono text-xs">
            quant_portfolio_briefs.md
          </code>
          . Every case study page includes sections that satisfy these
          expectations.
        </p>
      </header>
      <ol className="mt-10 space-y-8">
        {CROSS_CUTTING_STANDARDS.map((s, i) => (
          <li key={s.title} className="border-l-2 border-copper/50 pl-5">
            <span className="font-mono text-[10px] text-copper">
              {String(i + 1).padStart(2, "0")}
            </span>
            <h2 className="mt-1 font-display text-xl text-ink">{s.title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-stone">{s.body}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}
