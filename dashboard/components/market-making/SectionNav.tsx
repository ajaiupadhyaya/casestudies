"use client";

const LINKS = [
  { href: "#overview", label: "Overview" },
  { href: "#methodology", label: "Methodology" },
  { href: "#parameters", label: "Parameters" },
  { href: "#models", label: "Live" },
  { href: "#models-batch", label: "Monte Carlo" },
  { href: "#validation", label: "Validation" },
  { href: "#writeup", label: "Write-up" },
  { href: "#limitations", label: "Limits" },
];

export function SectionNav() {
  return (
    <nav
      aria-label="Page sections"
      className="sticky top-4 z-20 hidden xl:block"
    >
      <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-stone">
        Sections
      </p>
      <ul className="mt-3 space-y-0.5 border-l border-ink/10 pl-0">
        {LINKS.map((l) => (
          <li key={l.href}>
            <a
              href={l.href}
              className="block border-l-2 border-transparent py-1.5 pl-3 text-sm text-stone transition-colors hover:border-copper hover:text-ink -ml-px"
            >
              {l.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
