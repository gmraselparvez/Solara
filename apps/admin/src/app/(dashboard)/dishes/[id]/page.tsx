import { notFound } from "next/navigation";
import { getDishForEdit, listOptionsForEdit } from "@salora/cms/mutations";
import { requireEditor } from "@/lib/auth";
import { loadMediaItems } from "@/lib/media";
import { PageHeader } from "@/components/page-header";
import { DishForm } from "./dish-form";

export default async function DishPage({ params }: PageProps<"/dishes/[id]">) {
  const { id } = await params;
  const { db } = await requireEditor();
  const isNew = id === "new";
  const [dish, options, media] = await Promise.all([
    isNew ? Promise.resolve(null) : getDishForEdit(db, id).catch(() => null),
    listOptionsForEdit(db),
    loadMediaItems(db),
  ]);
  if (!isNew && !dish) notFound();

  return (
    <>
      <PageHeader title={dish?.name ?? "New dish"} description="Calories and protein per option come from the recipe book. Re-check them whenever the recipe changes." />
      <DishForm
        id={dish?.id ?? null}
        initial={{
          slug: dish?.slug ?? "",
          name: dish?.name ?? "",
          description: dish?.description ?? "",
          allergens: dish?.allergens ?? [],
          image_id: dish?.image_id ?? null,
          is_active: dish?.is_active ?? true,
          nutrition: options.map((o) => {
            const n = dish?.dish_nutrition.find((x) => x.option_id === o.id);
            return { option_id: o.id, kcal: n?.kcal ?? o.kcal_per_meal, protein_g: n?.protein_g ?? o.protein_g };
          }),
        }}
        options={options.map((o) => ({ id: o.id, name: o.name, target: o.kcal_per_meal }))}
        media={media}
      />
    </>
  );
}
