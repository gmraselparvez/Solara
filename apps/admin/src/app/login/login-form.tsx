"use client";

import { useActionState, useState } from "react";
import { Banner } from "@astryxdesign/core/Banner";
import { Button } from "@astryxdesign/core/Button";
import { TextInput } from "@astryxdesign/core/TextInput";
import { signInAction, type SignInState } from "@/actions/auth";

export function LoginForm({ next }: { next: string }) {
  const [state, action, pending] = useActionState<SignInState, FormData>(signInAction, {});
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  return (
    <form action={action} className="mt-6 space-y-4">
      <input type="hidden" name="next" value={next} />
      <TextInput label="Email" type="email" htmlName="email" value={email} onChange={setEmail} autoComplete="email" isRequired width="100%" />
      <TextInput label="Password" type="password" htmlName="password" value={password} onChange={setPassword} autoComplete="current-password" isRequired width="100%" />
      {state.error ? <Banner status="error" title="Could not sign in" description={state.error} /> : null}
      <Button label="Sign in" type="submit" variant="primary" isLoading={pending} width="100%" />
    </form>
  );
}
