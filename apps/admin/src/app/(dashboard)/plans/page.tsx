import { listOptionsForEdit } from "@salora/cms/mutations";
import { requireEditor } from "@/lib/auth";
import { PageHeader } from "@/components/page-header";
import { OptionForm, type OptionValue } from "./option-form";

export default async function PlansPage() {
  const { db } = await requireEditor();
  const options = await listOptionsForEdit(db);
  const toValue = (o: (typeof options)[number]): OptionValue => ({
    slug: o.slug,
    name: o.name,
    tagline: o.tagline,
    description: o.description,
    goal: o.goal as OptionValue["goal"],
    kcal_per_meal: o.kcal_per_meal,
    protein_g: o.protein_g,
    daily_need_kcal: o.daily_need_kcal,
    position: o.position,
    is_active: o.is_active,
    prices: [...o.plan_prices].sort((a, b) => a.days - b.days).map(({ days, label, price_total, is_featured }) => ({ days, label, price_total, is_featured })),
  });

  return (
    <>
      <PageHeader title="Plans & prices" description="Calorie options and the price of each plan length. Prices here are what customers see." />
      <div className="space-y-6">
        {options.map((o) => (
          <OptionForm key={o.id} id={o.id} initial={toValue(o)} />
        ))}
        <details className="rounded-card border border-dashed border-line p-6">
          <summary className="cursor-pointer font-semibold">Add a new option</summary>
          <div className="mt-4">
            <OptionForm
              id={null}
              initial={{
                slug: "",
                name: "",
                tagline: "",
                description: "",
                goal: "lose",
                kcal_per_meal: 600,
                protein_g: 45,
                daily_need_kcal: 1850,
                position: options.length,
                is_active: false,
                prices: [
                  { days: 3, label: "3-day trial", price_total: 0, is_featured: false },
                  { days: 7, label: "7-day", price_total: 0, is_featured: false },
                  { days: 21, label: "21-day", price_total: 0, is_featured: true },
                ],
              }}
            />
          </div>
        </details>
      </div>
    </>
  );
}
