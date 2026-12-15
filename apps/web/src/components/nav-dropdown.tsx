"use client";

import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { cn } from "@salora/ui/lib/cn";

/**
 * A main-menu link with a panel that opens on hover or keyboard focus (pattern:
 * Aceternity "navbar menu"). The link still goes to its page when clicked. The
 * panel closes when the pointer or focus leaves, or on Escape (focus returns to
 * the link), so it never traps or covers the page.
 */
export function NavDropdown({ label, href, className, children }: { label: string; href: string; className: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const linkRef = useRef<HTMLAnchorElement>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const show = () => {
    clearTimeout(closeTimer.current);
    setOpen(true);
  };
  // A short delay lets the pointer cross the gap between the link and the panel.
  const hide = () => {
    clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => setOpen(false), 120);
  };
  useEffect(() => () => clearTimeout(closeTimer.current), []);

  return (
    <div
      className="relative"
      onPointerEnter={(e) => e.pointerType === "mouse" && show()}
      onPointerLeave={(e) => e.pointerType === "mouse" && hide()}
      onFocus={show}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setOpen(false);
      }}
      onKeyDown={(e) => {
        if (e.key !== "Escape" || !open) return;
        setOpen(false);
        linkRef.current?.focus();
      }}
    >
      <Link ref={linkRef} href={href} className={cn(className, "inline-flex items-center gap-1")} aria-expanded={open} aria-controls={panelId}>
        {label}
        <ChevronDown aria-hidden="true" className={cn("size-3.5 transition-transform duration-200 motion-reduce:transition-none", open && "rotate-180")} />
      </Link>
      <div
        id={panelId}
        onClick={() => setOpen(false)}
        className={cn(
          "absolute top-full left-1/2 z-50 -translate-x-1/2 pt-5",
          "transition-[opacity,translate,visibility] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
          open ? "visible translate-y-0 opacity-100" : "invisible -translate-y-1 opacity-0",
        )}
      >
        <div className="rounded-card border border-line bg-white p-5 shadow-raised">{children}</div>
      </div>
    </div>
  );
}
