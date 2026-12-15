"use client";

import { usePathname } from "next/navigation";
import { Button } from "@astryxdesign/core/Button";
import { SideNav, SideNavHeading, SideNavItem, SideNavSection } from "@astryxdesign/core/SideNav";
import { signOutAction } from "@/actions/auth";

type Role = "owner" | "editor" | "kitchen" | "packing" | "delivery";
const EDITORS: Role[] = ["owner", "editor"];
const EVERYONE: Role[] = ["owner", "editor", "kitchen", "packing", "delivery"];

const SECTIONS: { title: string; items: { href: string; label: string; roles: Role[] }[] }[] = [
  { title: "Today", items: [
    { href: "/kitchen", label: "Kitchen", roles: EVERYONE },
    { href: "/orders", label: "Orders", roles: EDITORS },
    { href: "/sales", label: "Sales", roles: EDITORS },
  ] },
  { title: "Website", items: [
    { href: "/", label: "Overview", roles: EDITORS },
    { href: "/pages", label: "Pages", roles: EDITORS },
    { href: "/media", label: "Media library", roles: EDITORS },
  ] },
  { title: "Food", items: [
    { href: "/menu", label: "Weekly menu", roles: EDITORS },
    { href: "/dishes", label: "Dishes", roles: EDITORS },
    { href: "/plans", label: "Plans & prices", roles: EDITORS },
  ] },
  { title: "Business", items: [
    { href: "/areas", label: "Delivery areas", roles: EDITORS },
    { href: "/staff", label: "Staff", roles: ["owner"] },
    { href: "/settings", label: "Settings", roles: EDITORS },
  ] },
];

export function AdminNav({ name, role }: { name: string; role: Role }) {
  const pathname = usePathname();
  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`));

  return (
    <SideNav
      header={<SideNavHeading heading="SALORA" subheading="Dashboard" headingHref={EDITORS.includes(role) ? "/" : "/kitchen"} />}
      footer={
        <div className="space-y-2 p-2 text-small">
          <p className="truncate font-semibold text-ink">{name}</p>
          <p className="text-caption capitalize text-ink-muted">{role}</p>
          <form action={signOutAction}>
            <Button label="Sign out" type="submit" size="sm" variant="ghost" />
          </form>
        </div>
      }
    >
      {SECTIONS.map((section) => {
        const items = section.items.filter((item) => item.roles.includes(role));
        if (items.length === 0) return null;
        return (
          <SideNavSection key={section.title} title={section.title}>
            {items.map((item) => (
              <SideNavItem key={item.href} label={item.label} href={item.href} isSelected={isActive(item.href)} />
            ))}
          </SideNavSection>
        );
      })}
    </SideNav>
  );
}
