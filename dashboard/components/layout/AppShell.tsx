import Link from "next/link";
import { SidebarNav } from "./SidebarNav";

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative flex min-h-full">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-60 flex-col border-r border-ink/[0.08] bg-paper-elevated/95 backdrop-blur-sm lg:flex">
        <div className="border-b border-ink/[0.06] px-5 py-6">
          <Link href="/" className="group block">
            <span className="font-mono text-[10px] font-medium uppercase tracking-[0.28em] text-copper">
              Quant portfolio
            </span>
            <span className="mt-1.5 block font-display text-xl leading-tight text-ink transition-colors group-hover:text-copper">
              Case studies
            </span>
          </Link>
        </div>
        <nav className="flex-1 overflow-y-auto px-3 py-5">
          <p className="px-2.5 pb-2 font-mono text-[9px] uppercase tracking-[0.2em] text-stone">
            Briefs
          </p>
          <SidebarNav />
          <p className="mt-8 px-2.5 pb-2 font-mono text-[9px] uppercase tracking-[0.2em] text-stone">
            Standards
          </p>
          <Link
            href="/standards"
            className="block rounded-md px-2.5 py-2 text-sm text-stone transition-colors hover:bg-ink/[0.04] hover:text-ink"
          >
            Cross-cutting
          </Link>
        </nav>
        <div className="border-t border-ink/[0.06] px-5 py-4">
          <p className="text-[11px] leading-relaxed text-stone">
            Mandates from{" "}
            <code className="rounded bg-parchment px-1 py-0.5 font-mono text-[10px] text-ink-muted">
              quant_portfolio_briefs.md
            </code>
          </p>
        </div>
      </aside>

      <div className="relative z-10 flex min-h-full flex-1 flex-col lg:pl-60">
        <header className="sticky top-0 z-30 border-b border-ink/[0.08] bg-parchment/85 backdrop-blur-md lg:hidden">
          <div className="flex items-center justify-between gap-4 px-4 py-3">
            <Link href="/" className="font-display text-lg text-ink">
              Case studies
            </Link>
            <nav className="flex gap-2 overflow-x-auto text-xs">
              <Link href="/cases/market-making" className="whitespace-nowrap rounded-full bg-copper/10 px-2.5 py-1 text-copper">
                01
              </Link>
            </nav>
          </div>
        </header>
        <main className="flex-1">{children}</main>
      </div>
    </div>
  );
}
