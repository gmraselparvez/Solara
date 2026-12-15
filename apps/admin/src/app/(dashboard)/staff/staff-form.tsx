"use client";

import { useState, useTransition } from "react";
import { Button } from "@astryxdesign/core/Button";
import { Selector } from "@astryxdesign/core/Selector";
import { TextInput } from "@astryxdesign/core/TextInput";
import type { StaffRoleKey } from "@salora/cms/orders";
import { setStaffRoleAction } from "@/actions/operations";
import { SaveStatus, type SaveState } from "@/components/forms/save-status";

const REMOVE = "__remove__";

export function StaffForm({ roles }: { roles: { value: string; label: string; description: string }[] }) {
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("kitchen");
  const [status, setStatus] = useState<SaveState>(null);
  const [pending, start] = useTransition();

  return (
    <form
      className="space-y-4 rounded-card border border-line bg-white p-6"
      onSubmit={(e) => {
        e.preventDefault();
        start(async () => {
          const r = await setStaffRoleAction(email, role === REMOVE ? null : (role as StaffRoleKey));
          setStatus(r.ok ? { type: "success", message: role === REMOVE ? "Access removed." : `${email} is now ${role}.` } : { type: "error", message: r.error });
          if (r.ok) setEmail("");
        });
      }}
    >
      <h2 className="text-heading">Give someone access</h2>
      <div className="grid gap-4 sm:grid-cols-2">
        <TextInput label="Their email" type="email" value={email} onChange={setEmail} isRequired width="100%" />
        <Selector label="Role" value={role} onChange={setRole} options={[...roles, { value: REMOVE, label: "Remove access", description: "Back to a normal customer account" }]} width="100%" />
      </div>
      <Button label="Save role" type="submit" variant="primary" isLoading={pending} isDisabled={!email} />
      <SaveStatus state={status} />
    </form>
  );
}
