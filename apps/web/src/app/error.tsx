"use client";

import { Button } from "@astryxdesign/core/Button";
import { Container } from "@salora/ui/components/container";
import { contactLink } from "@/lib/contact-link";

// The error page cannot load site settings (they may be what failed), so it
// uses the default channel: Instagram.
const contact = contactLink(null);

export default function ErrorPage({ retry }: { error: unknown; retry: () => void }) {
  return (
    <Container className="py-24 text-center">
      <h1 className="text-title text-brand">Something went wrong</h1>
      <p className="mt-3 text-ink-muted">
        Please try again. If it keeps happening,{" "}
        <a
          href={contact.href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${contact.label} (opens in a new tab)`}
          className="font-semibold text-brand underline underline-offset-2 hover:no-underline"
        >
          message us
        </a>
        .
      </p>
      <div className="mt-6 flex justify-center">
        <Button label="Try again" onClick={() => retry()} variant="primary" size="lg" />
      </div>
    </Container>
  );
}
