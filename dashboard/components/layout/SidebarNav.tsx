"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CASE_STUDIES } from "@/lib/cases";

export function SidebarNav() {
  const pathname = usePathname();

  return (
    <>
      <ul className="space-y-0.5">
        {CASE_STUDIES.map((c) => {
          const href = `/cases/${c.slug}`;
          const active = pathname === href;
          return (
            <li key={c.slug}>
              <Link
                href={href}
                className={`flex items-baseline gap-2 rounded-md px-2.5 py-2 text-sm transition-colors ${
                  active
                    ? "bg-copper/10 font-medium text-copper"
                    : "text-stone hover:bg-ink/[0.04] hover:text-ink"
                }`}
              >
                <span className="font-mono text-[10px] opacity-80">
                  {String(c.number).padStart(2, "0")}
                </span>
                <span className="line-clamp-2 leading-snug">{c.shortTitle}</span>
                {c.status === "complete" ? (
                  <span className="ml-auto h-1.5 w-1.5 shrink-0 rounded-full bg-sage" aria-label="Complete" />
                ) : null}
              </Link>
            </li>
          );
        })}
      </ul>
    </>
  );
}
