import type { ReactNode } from "react";
import { AppShell } from "@astryxdesign/core/AppShell";
import { requireRole } from "@/lib/auth";
import { AdminNav } from "@/components/admin-nav";

export default async function DashboardLayout({ children }: { children: ReactNode }) {
  const { profile } = await requireRole();
  return (
    <AppShell sideNav={<AdminNav name={profile.full_name || profile.email} role={profile.role} />}>
      <div className="mx-auto w-full max-w-5xl px-5 py-10 sm:px-8 lg:px-10">{children}</div>
    </AppShell>
  );
}
