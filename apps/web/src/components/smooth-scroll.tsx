"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import "lenis/dist/lenis.css";

/**
 * Smooth, weighted scrolling for the whole site (the skiper29 / siena.film feel).
 * Mouse wheel and trackpad only: phones keep their own native scrolling, and
 * nested scrollers (the menu carousel, dialogs) scroll on their own.
 * Off entirely for visitors who ask for reduced motion.
 */
export function SmoothScroll() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lenis = new Lenis({
      autoRaf: true,
      lerp: 0.1,
      allowNestedScroll: true,
      stopInertiaOnNavigate: true,
      // In-page links (/#menu) glide; the CSS scroll-padding already keeps them below the sticky header.
      anchors: true,
    });
    return () => lenis.destroy();
  }, []);

  return null;
}
