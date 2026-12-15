import { listStaff } from "@salora/cms/orders";
import { OWNER_ONLY, requireRole } from "@/lib/auth";
import { PageHeader } from "@/components/page-header";
import { StaffForm } from "./staff-form";

const ROLE_HELP: Record<string, string> = {
  owner: "Everything, including staff and money",
  editor: "Website, menu, prices, orders",
  kitchen: "Kitchen screen: portions, allergies, meal tracker",
  packing: "Kitchen screen with addresses for packing",
  delivery: "Kitchen screen with routes, addresses and phone numbers",
};

export default async function StaffPage() {
  const { db, profile } = await requireRole(OWNER_ONLY);
  const staff = await listStaff(db);
  return (
    <>
      <PageHeader title="Staff" description="Give your team access. They sign in once on the dashboard login page, then you choose their role here." />
      <ul className="mb-8 divide-y divide-line rounded-card border border-line bg-white">
        {staff.map((s) => (
          <li key={s.id} className="flex flex-wrap items-center justify-between gap-2 p-4">
            <div>
              <p className="font-semibold text-ink">
                {s.full_name || "Unnamed"} {s.id === profile.id ? <span className="text-small font-normal text-ink-muted">(you)</span> : null}
              </p>
              <p className="text-small capitalize text-ink-muted">
                {s.role} · {ROLE_HELP[s.role ?? ""]}
              </p>
            </div>
          </li>
        ))}
      </ul>
      <StaffForm roles={Object.entries(ROLE_HELP).map(([value, help]) => ({ value, label: `${value[0]!.toUpperCase()}${value.slice(1)}`, description: help }))} />
    </>
  );
}
