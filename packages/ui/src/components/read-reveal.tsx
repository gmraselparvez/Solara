import type { CSSProperties } from "react";
import { cn } from "../lib/cn";

/**
 * A paragraph whose words light up one by one as it scrolls up the screen (CSS in
 * apps/web/src/app/scroll-motion.css, no JavaScript). Still, ordinary text when the
 * browser can't run it or the visitor asked for reduced motion.
 */
export function ReadReveal({ text, className }: { text: string; className?: string }) {
  const words = text.split(/\s+/);
  return (
    <p className={cn("salora-read", className)}>
      {words.map((word, i) => (
        <span key={i} style={{ "--p": i / words.length } as CSSProperties}>
          {word}{" "}
        </span>
      ))}
    </p>
  );
}
