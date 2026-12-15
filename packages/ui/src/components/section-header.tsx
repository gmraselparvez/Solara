import type { ReactNode } from "react";
import { cn } from "../lib/cn";
import { ReadReveal } from "./read-reveal";
import { SplitWords } from "./split-words";

/**
 * Eyebrow + heading + intro used at the top of every section and page.
 * Fixed spacing: eyebrow → heading 12px, heading → text 16px, header → content 40/48px.
 */
export function SectionHeader({
  kicker,
  heading,
  body,
  as: HeadingTag = "h2",
  align = "start",
  inverted = false,
  actions,
  className,
}: {
  kicker?: string;
  heading?: string;
  body?: string;
  as?: "h1" | "h2";
  align?: "start" | "center";
  inverted?: boolean;
  actions?: ReactNode;
  className?: string;
}) {
  if (!kicker && !heading && !body) return null;
  return (
    <header className={cn("mb-10 md:mb-12", align === "center" && "mx-auto text-center", actions ? "flex flex-wrap items-end justify-between gap-6" : false, className)}>
      <div className={cn("max-w-2xl", align === "center" && "mx-auto")}>
        {kicker ? <Kicker inverted={inverted}>{kicker}</Kicker> : null}
        {heading ? <HeadingTag className={cn("text-title", HeadingTag === "h2" && "salora-title", inverted ? "text-on-brand" : "text-brand")}>{HeadingTag === "h2" ? <SplitWords text={heading} /> : heading}</HeadingTag> : null}
        {body ? <ReadReveal text={body} className={cn("mt-4 text-lead", inverted ? "text-on-brand/85" : "text-ink-muted")} /> : null}
      </div>
      {actions ? <div className="flex flex-wrap gap-3">{actions}</div> : null}
    </header>
  );
}

/** Small sentence-case label above headings. */
export function Kicker({ children, inverted = false, className }: { children: string; inverted?: boolean; className?: string }) {
  return <p className={cn("mb-3 text-eyebrow", inverted ? "text-on-brand/80" : "text-gold", className)}>{children}</p>;
}
