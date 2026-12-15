import type { CSSProperties } from "react";

/**
 * A heading's words, each in its own clip box so it can rise into place as the heading scrolls
 * into view (CSS in apps/web/src/app/scroll-motion.css; no JavaScript). Words stay real text
 * separated by spaces, so screen readers and search engines read the heading as normal.
 */
export function SplitWords({ text }: { text: string }) {
  return text.split(/\s+/).map((word, i, all) => (
    <span key={i}>
      <span className="salora-word" style={{ "--i": i, "--n": all.length } as CSSProperties}>
        <span>{word}</span>
      </span>
      {i < all.length - 1 ? " " : null}
    </span>
  ));
}
