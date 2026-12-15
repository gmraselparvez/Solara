import { extendTailwindMerge } from "tailwind-merge";

/**
 * Tailwind-aware class joiner: later classes override earlier conflicting ones
 * (e.g. a page's `mb-8` replaces a component's default `mb-10`). Taught about the
 * SALORA type scale and radii so `text-title` (size) and `text-brand` (colour)
 * are not mistaken for each other.
 */
const twMerge = extendTailwindMerge({
  extend: {
    classGroups: {
      "font-size": [{ text: ["display", "title", "heading", "subheading", "eyebrow", "lead", "body", "small", "caption", "figure"] }],
      rounded: [{ rounded: ["card", "tile", "chip", "media"] }],
      shadow: [{ shadow: ["card", "raised"] }],
    },
  },
});

export function cn(...classes: Array<string | false | null | undefined>): string {
  return twMerge(classes.filter(Boolean).join(" "));
}
