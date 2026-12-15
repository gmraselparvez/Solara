import Link from "next/link";
import { requireEditor } from "@/lib/auth";
import { PageHeader } from "@/components/page-header";

export default async function OverviewPage() {
  const { db, profile } = await requireEditor();
  const count = async (table: "pages" | "dishes" | "media" | "calorie_options" | "delivery_areas") =>
    (await db.from(table).select("*", { count: "exact", head: true })).count ?? 0;
  const [pages, dishes, media, options, areas] = await Promise.all([
    count("pages"),
    count("dishes"),
    count("media"),
    count("calorie_options"),
    count("delivery_areas"),
  ]);

  const cards = [
    { href: "/pages", label: "Pages", value: pages, help: "Text, photos and sections of every page" },
    { href: "/menu", label: "Dishes", value: dishes, help: "Menu dishes with calories per option" },
    { href: "/plans", label: "Calorie options", value: options, help: "Lean, Cut, Balance, Build and prices" },
    { href: "/media", label: "Media files", value: media, help: "Photos and videos used on the site" },
    { href: "/areas", label: "Delivery areas", value: areas, help: "Areas customers can choose" },
  ];

  return (
    <>
      <PageHeader title={`Hello, ${profile.full_name || "there"}`} description="Everything on the SALORA website is edited here. Changes go live as soon as you save." />
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((c) => (
          <li key={c.href}>
            <Link href={c.href} className="block rounded-card border border-line bg-white p-6 transition-colors hover:border-brand">
              <p className="text-eyebrow text-gold">{c.label}</p>
              <p className="mt-1 text-title text-brand">{c.value}</p>
              <p className="mt-1 text-small text-ink-muted">{c.help}</p>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
