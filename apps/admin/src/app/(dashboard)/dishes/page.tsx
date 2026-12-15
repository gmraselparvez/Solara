import Link from "next/link";
import { Badge } from "@astryxdesign/core/Badge";
import { Button } from "@astryxdesign/core/Button";
import { listDishes } from "@salora/cms/mutations";
import { requireEditor } from "@/lib/auth";
import { PageHeader } from "@/components/page-header";

export default async function DishesPage() {
  const { db } = await requireEditor();
  const dishes = await listDishes(db);
  return (
    <>
      <PageHeader
        title="Dishes"
        description="Every dish with its photo, description, allergens and calories for each option."
        actions={<Button label="Add dish" href="/dishes/new" variant="primary" />}
      />
      <ul className="divide-y divide-line rounded-card border border-line bg-white">
        {dishes.map((d) => (
          <li key={d.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
            <div>
              <Link href={`/dishes/${d.id}`} className="font-semibold text-ink hover:text-brand">
                {d.name}
              </Link>
              <p className="text-small text-ink-muted">{d.allergens.length ? `Allergens: ${d.allergens.join(", ")}` : "No listed allergens"}</p>
            </div>
            <div className="flex gap-2">
              {!d.image_id ? <Badge variant="warning" label="No photo" /> : null}
              {!d.is_active ? <Badge variant="neutral" label="Hidden" /> : null}
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
