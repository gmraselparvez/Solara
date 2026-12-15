import { Accordion } from "@salora/ui/components/accordion";
import { SectionShell } from "@salora/ui/components/section-shell";
import { SectionHeader } from "@salora/ui/components/section-header";
import type { SectionProps } from "./types";

/** Questions use the narrow column so answers stay at a readable line length. */
export function FaqSection({ data }: SectionProps<"faq">) {
  return (
    <SectionShell tone={data.tone} anchor={data.anchor} size="narrow">
      <SectionHeader kicker={data.kicker} heading={data.heading} inverted={data.tone === "brand"} align="center" />
      <Accordion
        name="faq"
        items={data.items.map((item, i) => ({ id: String(i), title: item.question, content: item.answer }))}
      />
    </SectionShell>
  );
}
