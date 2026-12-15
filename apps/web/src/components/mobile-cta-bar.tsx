"use client";

import { Suspense, useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Button } from "@astryxdesign/core/Button";
import type { LinkValue } from "@salora/cms/fields";
import { cn } from "@salora/ui/lib/cn";

/** Pages where the bar would cover the page's own main action or a form. */
const HIDDEN_ON = ["/calculator", "/order", "/account", "/sign-in"];

/**
 * Phones only: once the visitor has scrolled past the first screen, the main
 * action stays one thumb-tap away at the bottom. Hidden on tablet and desktop,
 * where the header button is always visible, and on the pages in HIDDEN_ON.
 * Text and button come from the dashboard (Settings → Navigation); an empty
 * text hides the bar.
 */
export function MobileCtaBar({ text, cta }: { text: string; cta: LinkValue }) {
  if (!text || !cta.label || !cta.href) return null;
  // usePathname can suspend under Cache Components; render nothing until it resolves
  // so the rest of the layout stays in the prerendered shell.
  return (
    <Suspense fallback={null}>
      <Bar text={text} cta={cta} />
    </Suspense>
  );
}

function Bar({ text, cta }: { text: string; cta: LinkValue }) {
  const pathname = usePathname();
  const [visible, setVisible] = useState(false);
  const hidden = HIDDEN_ON.some((p) => pathname === p || pathname.startsWith(`${p}/`));

  useEffect(() => {
    if (hidden) return;
    const onScroll = () => setVisible(window.scrollY > window.innerHeight * 0.8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [hidden]);

  if (hidden) return null;

  return (
    <div
      aria-hidden={!visible}
      inert={!visible}
      className={cn(
        "fixed inset-x-0 bottom-0 z-30 border-t border-line bg-white/95 backdrop-blur-md transition-transform duration-300 md:hidden",
        "pb-[env(safe-area-inset-bottom)]",
        visible ? "translate-y-0" : "translate-y-full",
      )}
    >
      <div className="flex h-[72px] items-center justify-between gap-4 px-5">
        <p className="min-w-0 text-small font-semibold text-ink">{text}</p>
        <Button label={cta.label} href={cta.href} variant="primary" size="lg" className="shrink-0" />
      </div>
    </div>
  );
}
