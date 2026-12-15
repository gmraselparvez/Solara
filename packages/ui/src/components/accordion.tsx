import type { ReactNode } from "react";
import { cn } from "../lib/cn";

export interface AccordionItem {
  id: string;
  title: ReactNode;
  content: ReactNode;
}

/**
 * Design-system accordion built on native <details>/<summary>: keyboard and
 * screen-reader accessible with no JavaScript, works in Server Components.
 *
 * Geometry: each item is a card (radius --salora-radius), 20px vertical /
 * 24px horizontal padding, 12px between items, a 32px icon button aligned to
 * the first line of the question. The open item gets the brand ring.
 */
export function Accordion({ items, name, className }: { items: AccordionItem[]; name?: string; className?: string }) {
  return (
    <div className={cn("space-y-3", className)}>
      {items.map((item) => (
        <details
          key={item.id}
          name={name}
          className="group rounded-card border border-line bg-white transition-[border-color,box-shadow] duration-200 open:border-brand/40 open:shadow-card"
        >
          <summary className="flex cursor-pointer list-none items-start justify-between gap-6 rounded-card px-6 py-5 text-left outline-none focus-visible:ring-2 focus-visible:ring-brand [&::-webkit-details-marker]:hidden">
            <span className="text-subheading text-ink">{item.title}</span>
            <span
              aria-hidden="true"
              className="-my-1 flex size-8 shrink-0 items-center justify-center rounded-full bg-sand text-brand transition-transform duration-200 group-open:rotate-45 group-open:bg-brand group-open:text-on-brand"
            >
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round">
                <path d="M7 1.5v11M1.5 7h11" />
              </svg>
            </span>
          </summary>
          <div className="px-6 pb-6 pr-20 text-body text-ink-muted">{item.content}</div>
        </details>
      ))}
    </div>
  );
}
