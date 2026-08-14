import type { ReactNode } from "react";

interface SectionCardProps {
  id: string;
  title: string;
  description?: string;
  children: ReactNode;
  action?: ReactNode;
  variant?: "default" | "highlight";
}

export function SectionCard({
  id,
  title,
  description,
  children,
  action,
  variant = "default",
}: SectionCardProps) {
  return (
    <section
      id={id}
      className={`scroll-mt-28 rounded-xl border transition-shadow animate-fade-up ${
        variant === "highlight"
          ? "border-copper/20 bg-gradient-to-br from-paper-elevated to-copper/[0.04] shadow-[var(--shadow-card)]"
          : "border-ink/[0.08] bg-paper-elevated/70 shadow-[var(--shadow-soft)] hover:shadow-[var(--shadow-card)]"
      }`}
    >
      <header className="flex flex-wrap items-start justify-between gap-4 border-b border-ink/[0.06] px-6 py-5">
        <div>
          <h2 className="font-display text-xl font-normal tracking-tight text-ink sm:text-2xl">
            {title}
          </h2>
          {description ? (
            <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-stone">
              {description}
            </p>
          ) : null}
        </div>
        {action ? <div className="shrink-0">{action}</div> : null}
      </header>
      <div className="px-6 py-5">{children}</div>
    </section>
  );
}
