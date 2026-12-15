import type { ReactNode } from "react";
import { cn } from "../lib/cn";

/**
 * The page column: 1152px max (72 × 16), 20px gutters on phones, 32px from tablet.
 * Every band, header and footer uses it so left edges line up across the site.
 */
export function Container({ children, className, size = "default" }: { children: ReactNode; className?: string; size?: "default" | "narrow" }) {
  return (
    <div className={cn("mx-auto w-full px-5 sm:px-8", size === "narrow" ? "max-w-3xl" : "max-w-6xl", className)}>{children}</div>
  );
}
