import { Suspense } from "react";
import { SectionShell } from "@salora/ui/components/section-shell";
import { SectionHeader } from "@salora/ui/components/section-header";
import { loadOptions, loadSettings } from "@/lib/content";
import { PlanPicker } from "./plan-picker";
import type { SectionProps } from "./types";

export async function PlansSection({ data }: SectionProps<"plans">) {
  const [options, { settings }] = await Promise.all([loadOptions(), loadSettings()]);
  return (
    <SectionShell tone={data.tone} anchor={data.anchor}>
      <SectionHeader kicker={data.kicker} heading={data.heading} body={data.body} as="h1" />
      {/* PlanPicker reads ?option= from the URL, which is request-time data. */}
      <Suspense fallback={<div className="h-80 animate-pulse rounded-card bg-sand" />}>
        <PlanPicker options={options} currency={settings.currency} />
      </Suspense>
      {data.footnote ? <p className="mt-8 text-small text-ink-muted">{data.footnote}</p> : null}
    </SectionShell>
  );
}
