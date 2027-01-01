import type { Metadata } from "next";
import type { ReactNode } from "react";
import { BrandStyle } from "@salora/ui/brand-style";
import { DesignSystemProvider } from "@salora/ui/providers";
import { DEFAULT_SETTINGS } from "@salora/cms/settings";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "SALORA Dashboard", template: "%s · SALORA Dashboard" },
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      {/* Browser extensions add attributes to <body>; that is not an error of ours */}
      <body className="bg-white" suppressHydrationWarning>
        <BrandStyle tokens={DEFAULT_SETTINGS.theme} />
        <DesignSystemProvider>{children}</DesignSystemProvider>
      </body>
    </html>
  );
}
