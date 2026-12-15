import { SectionShell } from "@salora/ui/components/section-shell";
import { SectionHeader } from "@salora/ui/components/section-header";
import { loadOptions, loadSettings } from "@/lib/content";
import { toCalculatorConfig } from "@/lib/calculator-config";
import { contactLink } from "@/lib/contact-link";
import { CalorieCalculator } from "./calorie-calculator";
import type { SectionProps } from "./types";

export async function CalculatorSection({ data }: SectionProps<"calculator">) {
  const [options, { settings }] = await Promise.all([loadOptions(), loadSettings()]);
  return (
    <SectionShell tone={data.tone}>
      <SectionHeader kicker={data.kicker} heading={data.heading} body={data.body} as="h1" />
      <CalorieCalculator
        config={toCalculatorConfig(settings.calculator)}
        currency={settings.currency}
        options={options.map((o) => ({
          slug: o.slug,
          name: o.name,
          tagline: o.tagline,
          kcalPerMeal: o.kcalPerMeal,
          proteinG: o.proteinG,
          fromPerDay: Math.min(...o.prices.map((p) => p.perDay)),
        }))}
        contact={contactLink(settings.contact)}
        copy={{ resultHeading: data.resultHeading, ctaLabel: data.ctaLabel, explainer: data.explainer, referralMessage: data.referralMessage }}
      />
    </SectionShell>
  );
}
