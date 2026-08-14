"use client";

import type { CaseSection } from "@/types/case-study";

export function CaseStudyNav({ sections }: { sections: CaseSection[] }) {
  return (
    <nav
      aria-label="Case study sections"
      className="sticky top-8 hidden xl:block"
    >
      <p className="font-mono text-[9px] uppercase tracking-widest text-stone">
        On this page
      </p>
      <ul className="mt-3 space-y-1 border-l border-ink/15">
        {sections.map((s) => (
          <li key={s.id}>
            <a
              href={`#${s.id}`}
              className="block border-l-2 border-transparent py-1 pl-3 text-sm text-stone hover:border-copper hover:text-ink transition-colors -ml-px"
            >
              {s.title}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
