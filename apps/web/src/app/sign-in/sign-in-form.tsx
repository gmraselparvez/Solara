"use client";

import { startTransition, useActionState, useState } from "react";
import { Banner } from "@astryxdesign/core/Banner";
import { Button } from "@astryxdesign/core/Button";
import { TextInput } from "@astryxdesign/core/TextInput";
import { sendCodeAction, verifyCodeAction, type ActionState } from "@/actions/account";
import type { ContactLink } from "@/lib/contact-link";

export function SignInForm({ next, ordering, contact }: { next: string; ordering: string | null; contact: ContactLink }) {
  const [sent, sendCode, sending] = useActionState<ActionState, FormData>(sendCodeAction, { step: "email" });
  const [verified, verifyCode, verifying] = useActionState<ActionState, FormData>(verifyCodeAction, {});
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  /** True after "Use a different email", until the next code is requested. */
  const [changingEmail, setChangingEmail] = useState(false);
  /** True after "Send a new code", until the customer tries the code again. */
  const [resent, setResent] = useState(false);
  const onCodeStep = sent.step === "code" && !changingEmail;
  const codeError = resent ? undefined : verified.error;
  const error = onCodeStep ? codeError : sent.error;

  const reminder = ordering ? (
    <p className="mt-4 rounded-tile bg-sand px-4 py-3 text-small text-ink">
      Signing in to order: <strong>{ordering}</strong>
    </p>
  ) : null;

  return onCodeStep ? (
    <>
      {reminder}
      <form action={verifyCode} onSubmit={() => setResent(false)} className="mt-6 space-y-4">
        <input type="hidden" name="email" value={sent.email ?? ""} />
        <input type="hidden" name="next" value={next} />
        <p className="text-small text-ink">
          We sent a code to <strong>{sent.email}</strong>.
        </p>
        <TextInput
          label="6-digit code"
          htmlName="code"
          value={code}
          onChange={setCode}
          inputMode="numeric"
          autoComplete="one-time-code"
          status={error ? { type: "error" } : undefined}
          hasAutoFocus
          isRequired
          width="100%"
        />
        <div role="alert">{error ? <Banner status="error" title="Not signed in" description={error} /> : null}</div>
        <p className="text-small text-ink-muted" aria-live="polite">
          {resent && !sending ? `We sent a new code to ${sent.email}.` : ""}
        </p>
        <Button label="Sign in" type="submit" variant="primary" size="lg" isLoading={verifying} width="100%" />
        <div className="flex flex-wrap justify-between gap-2">
          <Button
            label="Send a new code"
            variant="ghost"
            size="lg"
            isLoading={sending}
            onClick={() => {
              const data = new FormData();
              data.set("email", sent.email ?? "");
              setResent(true);
              setCode("");
              startTransition(() => sendCode(data));
            }}
          />
          <Button
            label="Use a different email"
            variant="ghost"
            size="lg"
            onClick={() => {
              setChangingEmail(true);
              setResent(false);
              setCode("");
            }}
          />
        </div>
      </form>
    </>
  ) : (
    <>
      {reminder}
      <form action={sendCode} onSubmit={() => setChangingEmail(false)} className="mt-6 space-y-4">
        <TextInput
          label="Email"
          type="email"
          htmlName="email"
          value={email}
          onChange={setEmail}
          autoComplete="email"
          status={!changingEmail && sent.error ? { type: "error" } : undefined}
          isRequired
          width="100%"
        />
        <div role="alert">
          {!changingEmail && sent.error ? <Banner status="error" title="Could not send the code" description={sent.error} /> : null}
        </div>
        <Button label="Email me a code" type="submit" variant="primary" size="lg" isLoading={sending} width="100%" />
      </form>
      <p className="mt-6 border-t border-line pt-5 text-small text-ink-muted">
        Prefer to order by message?{" "}
        <a
          href={contact.href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${contact.label} (opens in a new tab)`}
          className="font-semibold text-brand underline underline-offset-2 hover:no-underline"
        >
          Message us
        </a>
      </p>
    </>
  );
}
