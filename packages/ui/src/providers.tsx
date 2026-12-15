"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { Theme } from "@astryxdesign/core/theme";
import { LinkProvider } from "@astryxdesign/core/Link";
import { neutralTheme } from "@astryxdesign/theme-neutral/built";

/**
 * Astryx theme + Next.js routing for every Astryx link and button `href`
 * (official Astryx Next.js setup). SALORA is a light-only brand, so the mode is
 * fixed to light; brand colours come from <BrandStyle>.
 */
export function DesignSystemProvider({ children }: { children: ReactNode }) {
  return (
    <Theme theme={neutralTheme} mode="light">
      <LinkProvider component={Link}>{children}</LinkProvider>
    </Theme>
  );
}
