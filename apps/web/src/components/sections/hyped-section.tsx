import { Suspense } from "react";
import { SectionShell } from "@salora/ui/components/section-shell";
import { SectionHeader } from "@salora/ui/components/section-header";
import { HypedGallery, type HypedDish } from "./hyped-gallery";
import type { SectionProps } from "./types";

const OPTION_LABELS: Record<string, string> = { lean: "Lean", cut: "Cut", balance: "Balance", build: "Build" };

/**
 * "Our most hyped items": the dishes people ask about most, as a coverflow
 * carousel (Skiper UI skiper49, on Swiper).
 */
export function HypedSection({ data, media }: SectionProps<"hyped">) {
  const dishes: HypedDish[] = data.items.flatMap((item) => {
    const asset = item.media ? media[item.media] : undefined;
    if (!asset || asset.kind !== "image") return [];
    // The option shows when one is chosen; the numbers only when both are filled in.
    const option = item.option !== "none" ? OPTION_LABELS[item.option] : undefined;
    const hasNumbers = typeof item.kcal === "number" && typeof item.protein === "number";
    const nutrition = option
      ? { option, kcal: hasNumbers ? item.kcal : undefined, protein: hasNumbers ? item.protein : undefined }
      : undefined;
    return [{ name: item.name, note: item.note ?? "", media: asset, nutrition }];
  });
  if (dishes.length === 0) return null;
  const inverted = data.tone === "brand";

  return (
    <SectionShell tone={data.tone} anchor={data.anchor}>
      <SectionHeader heading={data.heading} body={data.body} inverted={inverted} />
      {/* Swiper reads the clock while rendering, which Next.js only allows inside Suspense. */}
      <Suspense fallback={<div className="h-[381px] md:h-[456px]" />}>
        <HypedGallery dishes={dishes} />
      </Suspense>
    </SectionShell>
  );
}
