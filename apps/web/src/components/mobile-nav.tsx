"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { Button } from "@astryxdesign/core/Button";
import type { LinkValue } from "@salora/cms/fields";

/**
 * Mobile menu. It closes when a link is tapped, on Escape (focus returns to
 * the menu button) and on a tap outside it. It deliberately does not read
 * the current URL, so the site header stays part of the prerendered shell.
 */
export function MobileNav({ items, cta }: { items: { label: string; href: string }[]; cta: LinkValue }) {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      buttonRef.current?.focus();
    };
    const onPointer = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [open]);
  const links = [...items, { label: "My SALORA", href: "/account" }];

  return (
    <div ref={rootRef} className="md:hidden">
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((v) => !v)}
        className="inline-flex size-11 items-center justify-center rounded-full border border-line text-ink transition-colors hover:border-brand"
      >
        <span className="sr-only">{open ? "Close menu" : "Open menu"}</span>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" aria-hidden="true">
          {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
        </svg>
      </button>
      {open ? (
        <div id={panelId} className="absolute inset-x-0 top-full border-b border-line bg-white shadow-card">
          <nav aria-label="Mobile" className="mx-auto flex max-w-6xl flex-col px-5 py-2 sm:px-8">
            {links.map((item) => (
              <Link key={item.href} href={item.href} onClick={() => setOpen(false)} className="border-b border-line py-4 text-body font-medium text-ink last:border-0">
                {item.label}
              </Link>
            ))}
          </nav>
          {cta.label && cta.href ? (
            <div className="mx-auto max-w-6xl px-5 pb-5 sm:px-8">
              <Button label={cta.label} href={cta.href} variant="primary" size="lg" width="100%" onClick={() => setOpen(false)} />
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
