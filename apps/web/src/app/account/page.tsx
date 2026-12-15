import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { Button } from "@astryxdesign/core/Button";
import { SectionShell } from "@salora/ui/components/section-shell";
import { createClient } from "@salora/database/server";
import { getCustomerProfile, getKitchenProgress, getMySubscriptions } from "@salora/cms/orders";
import { dhakaToday } from "@salora/core/dates";
import { loadSettings } from "@/lib/content";
import { signOutAction } from "@/actions/account";
import { MyPlans } from "./my-plans";

export const metadata: Metadata = { title: "My SALORA", robots: { index: false } };

export default function AccountPage() {
  return (
    <SectionShell>
      <Suspense fallback={<div className="h-96 animate-pulse rounded-tile bg-sand" />}>
        <AccountContent />
      </Suspense>
    </SectionShell>
  );
}

async function AccountContent() {
  const supabase = await createClient();
  const profile = await getCustomerProfile(supabase);
  if (!profile) redirect("/sign-in?next=/account");

  const today = dhakaToday();
  const [plans, progress, { settings }] = await Promise.all([getMySubscriptions(supabase), getKitchenProgress(supabase, today), loadSettings()]);

  return (
    <>
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-line pb-5">
        <div>
          <p className="text-eyebrow text-gold">My SALORA</p>
          <h1 className="text-title text-brand">Hi{profile.full_name ? `, ${profile.full_name.split(" ")[0]}` : ""}</h1>
          <p className="mt-1 text-small text-ink-muted">{profile.email}</p>
        </div>
        <div className="flex gap-2">
          <Button label="Order a plan" href="/order" variant="primary" size="lg" />
          <form action={signOutAction}>
            <Button label="Sign out" type="submit" variant="ghost" size="lg" />
          </form>
        </div>
      </header>
      <MyPlans
        plans={plans}
        today={today}
        progress={progress}
        cutoffHour={settings.orders.pauseCutoffHour ?? 20}
        currency={settings.currency}
      />
    </>
  );
}
