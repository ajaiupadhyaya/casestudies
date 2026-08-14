import type { ReactNode } from "react";

interface PlaceholderPanelProps {
  label: string;
  hint?: string;
  height?: "sm" | "md" | "lg";
  children?: ReactNode;
}

const heights = {
  sm: "min-h-[140px]",
  md: "min-h-[220px]",
  lg: "min-h-[320px]",
};

export function PlaceholderPanel({
  label,
  hint = "Implementation pending — wire models and charts here.",
  height = "md",
  children,
}: PlaceholderPanelProps) {
  return (
    <div
      className={`relative flex flex-col items-center justify-center rounded border border-dashed border-ink/20 bg-ink/[0.02] ${heights[height]} px-6 py-8 text-center`}
    >
      {children ?? (
        <>
          <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-copper">
            {label}
          </span>
          <p className="mt-2 max-w-md text-sm text-stone">{hint}</p>
        </>
      )}
    </div>
  );
}
