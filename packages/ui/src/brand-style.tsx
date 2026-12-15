import { brandCss, googleFontsUrl, type BrandTokens } from "./lib/brand";

/**
 * Server-rendered brand theme: loads the chosen Google Fonts and overrides the
 * design tokens with the colours saved in the dashboard, so the first paint
 * already uses the right brand (no flash).
 *
 * Uses React 19 resource hoisting (`href` + `precedence`): React places and
 * de-duplicates these in <head> itself, so tags injected by browser extensions
 * can't cause hydration mismatches. Render it anywhere in the tree.
 */
export function BrandStyle({ tokens }: { tokens: BrandTokens }) {
  return (
    <>
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
      <link rel="stylesheet" href={googleFontsUrl(tokens)} precedence="default" />
      <style href="salora-brand-tokens" precedence="high">
        {brandCss(tokens)}
      </style>
    </>
  );
}
