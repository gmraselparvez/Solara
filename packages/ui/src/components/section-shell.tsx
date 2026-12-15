import type { ReactNode } from "react";
import { cn } from "../lib/cn";
import { Container } from "./container";

export type SectionTone = "default" | "cream" | "muted" | "brand";

const TONE_CLASS: Record<SectionTone, string> = {
  default: "bg-white text-ink",
  cream: "bg-cream text-ink",
  muted: "bg-sand text-ink",
  brand: "bg-brand text-on-brand",
};

/**
 * A full-width page band. Every band uses the same vertical rhythm
 * (--salora-section-y, 64 → 96px) so section heights stay proportional.
 * `data-tone` lets nested components (e.g. buttons) adapt to dark bands.
 */
export function SectionShell({
  children,
  tone = "default",
  anchor,
  className,
  containerClassName,
  size = "default",
  as: Tag = "section",
}: {
  children: ReactNode;
  tone?: SectionTone;
  anchor?: string;
  className?: string;
  containerClassName?: string;
  size?: "default" | "narrow";
  as?: "section" | "div";
}) {
  return (
    <Tag id={anchor || undefined} data-tone={tone} className={cn("py-section", TONE_CLASS[tone], className)}>
      <Container size={size} className={containerClassName}>
        {children}
      </Container>
    </Tag>
  );
}
