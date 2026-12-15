import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { Banner } from "@astryxdesign/core/Banner";
import { SectionShell } from "@salora/ui/components/section-shell";
import { SectionHeader } from "@salora/ui/components/section-header";
import { createClient } from "@salora/database/server";
import { getCustomerProfile } from "@salora/cms/orders";
import { earliestStartDate } from "@salora/core/dates";
import { loadAreas, loadOptions, loadSettings } from "@/lib/content";
import { contactLink } from "@/lib/contact-link";
import { CheckoutForm } from "./checkout-form";

export const metadata: Metadata = { title: "Order", robots: { index: false } };

export default function OrderPage({ searchParams }: PageProps<"/order">) {
  return (
    <SectionShell>
      <SectionHeader kicker="Checkout" heading="Order your plan" as="h1" />
      <Suspense fallback={<div className="h-96 animate-pulse rounded-card bg-sand" />}>
        {searchParams.then(({ option, days }) => (
          <OrderContent option={typeof option === "string" ? option : undefined} days={Number(days) || undefined} />
        ))}
      </Suspense>
    </SectionShell>
  );
}

async function OrderContent({ option, days }: { option?: string; days?: number }) {
  const supabase = await createClient();
  const profile = await getCustomerProfile(supabase);
  if (!profile) {
    // Keep the chosen plan so sign-in can show it and bring the customer back to it.
    const params = new URLSearchParams();
    if (option) params.set("option", option);
    if (days) params.set("days", String(days));
    const next = params.size ? `/order?${params}` : "/order";
    redirect(`/sign-in?next=${encodeURIComponent(next)}`);
  }

  const [options, areas, { settings }] = await Promise.all([loadOptions(), loadAreas(), loadSettings()]);
  const orders = settings.orders;

  if (!orders.isOpen) {
    return (
      <div className="max-w-xl">
        <Banner status="info" title="Not taking new orders right now" description={orders.closedMessage} />
      </div>
    );
  }

  return (
    <CheckoutForm
      options={options}
      areas={areas}
      currency={settings.currency}
      orders={{
        basmatiPerDay: orders.basmatiPerDay ?? 30,
        bkashNumber: orders.bkashNumber,
        nagadNumber: orders.nagadNumber,
        cashOnDelivery: orders.cashOnDelivery,
        paymentInstructions: orders.paymentInstructions,
        pauseCutoffHour: orders.pauseCutoffHour ?? 20,
      }}
      contact={contactLink(settings.contact)}
      earliestStart={earliestStartDate(orders.pauseCutoffHour ?? 20)}
      initial={{
        option: options.some((o) => o.slug === option) ? option! : (options[1]?.slug ?? options[0]?.slug ?? ""),
        days: days ?? 21,
        name: profile.full_name ?? "",
        phone: profile.phone ?? "",
        address: profile.address ?? "",
        areaId: profile.area_id ?? "",
        allergies: profile.allergies ?? [],
        protein: profile.protein_preference === "tofu" ? "tofu" : "paneer",
      }}
    />
  );
}
