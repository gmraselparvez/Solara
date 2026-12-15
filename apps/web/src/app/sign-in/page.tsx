import type { Metadata } from "next";
import { Suspense } from "react";
import { Container } from "@salora/ui/components/container";
import { loadOptions, loadSettings } from "@/lib/content";
import { contactLink } from "@/lib/contact-link";
import { SignInForm } from "./sign-in-form";

export const metadata: Metadata = { title: "Sign in", robots: { index: false } };

export default function SignInPage({ searchParams }: PageProps<"/sign-in">) {
  return (
    <Container className="flex justify-center py-16">
      <div className="w-full max-w-md rounded-card border border-line bg-white p-7">
        <p className="text-eyebrow text-gold">My SALORA</p>
        <h1 className="mt-1 text-title text-brand">Sign in</h1>
        <p className="mt-1 text-small text-ink-muted">We&apos;ll email you a 6-digit code. No password needed.</p>
        <Suspense fallback={<div className="mt-6 h-40" />}>
          {searchParams.then(({ next }) => (
            <SignInContent next={typeof next === "string" ? next : "/account"} />
          ))}
        </Suspense>
      </div>
    </Container>
  );
}

async function SignInContent({ next }: { next: string }) {
  const [options, { settings }] = await Promise.all([loadOptions(), loadSettings()]);
  return <SignInForm next={next} ordering={orderingSummary(next, options)} contact={contactLink(settings.contact)} />;
}

/** "/order?option=cut&days=7" → "Cut · 7 days", so the customer sees what they were ordering. */
function orderingSummary(next: string, options: { slug: string; name: string }[]): string | null {
  let url: URL;
  try {
    url = new URL(next, "http://salora.local");
  } catch {
    return null;
  }
  if (url.pathname !== "/order") return null;
  const option = options.find((o) => o.slug === url.searchParams.get("option"));
  const days = Number(url.searchParams.get("days")) || 0;
  const parts = [option?.name, days ? `${days} days` : null].filter(Boolean);
  return parts.length ? parts.join(" · ") : null;
}
