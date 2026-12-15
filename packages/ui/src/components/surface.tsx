import type { ElementType, ReactNode } from "react";
import { cn } from "../lib/cn";

type Tone = "white" | "sand" | "cream" | "glass";
type Padding = "none" | "sm" | "md" | "lg";

const TONE: Record<Tone, string> = {
  white: "bg-white border border-line",
  sand: "bg-sand",
  cream: "bg-cream",
  glass: "bg-white/10",
};
/* 16 / 24 / 32px, on the 8px grid. */
const PADDING: Record<Padding, string> = { none: "", sm: "p-4", md: "p-6", lg: "p-6 sm:p-8" };

/**
 * The one card used across the site and dashboard: same radius (--salora-radius),
 * border and padding everywhere. `selected` draws the brand ring used for
 * chosen plans and options; `raised` adds the soft brand shadow.
 */
export function Surface<T extends ElementType = "div">({
  as,
  tone = "white",
  padding = "md",
  selected = false,
  raised = false,
  className,
  children,
  ...rest
}: {
  as?: T;
  tone?: Tone;
  padding?: Padding;
  selected?: boolean;
  raised?: boolean;
  className?: string;
  children: ReactNode;
} & Omit<React.ComponentPropsWithoutRef<T>, "as" | "className" | "children">) {
  const Tag = (as ?? "div") as ElementType;
  return (
    <Tag
      className={cn(
        "rounded-card",
        TONE[tone],
        PADDING[padding],
        selected && "border-brand ring-2 ring-brand/15",
        raised && "shadow-card",
        className,
      )}
      {...rest}
    >
      {children}
    </Tag>
  );
}
