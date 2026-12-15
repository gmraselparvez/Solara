"use client";

import { useRouter } from "next/navigation";
import { Tab, TabList } from "@astryxdesign/core/TabList";

/** Tabs that switch by URL (e.g. ?status=active), usable from Server Components. */
export function LinkTabs({ value, tabs }: { value: string; tabs: { value: string; label: string; href: string }[] }) {
  const router = useRouter();
  return (
    <TabList value={value} onChange={(next) => router.push(tabs.find((t) => t.value === next)?.href ?? "")} overflow="auto">
      {tabs.map((t) => (
        <Tab key={t.value} value={t.value} label={t.label} href={t.href} />
      ))}
    </TabList>
  );
}
