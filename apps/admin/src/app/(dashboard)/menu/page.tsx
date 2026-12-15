import { getMenuSlots, listDishes } from "@salora/cms/mutations";
import { requireEditor } from "@/lib/auth";
import { PageHeader } from "@/components/page-header";
import { MenuGrid } from "./menu-grid";

export default async function MenuPage({ searchParams }: PageProps<"/menu">) {
  const { week } = await searchParams;
  const { db } = await requireEditor();
  const [slots, dishes] = await Promise.all([getMenuSlots(db), listDishes(db)]);
  const weeks = [1, 2, 3];
  const current = weeks.includes(Number(week)) ? Number(week) : 1;

  return (
    <>
      <PageHeader title="Weekly menu" description="Pick the lunch and dinner dish for every day of the rotation. Saturday is off." />
      <MenuGrid
        week={current}
        weeks={weeks}
        slots={slots.filter((s) => s.week === current).map((s) => ({ weekday: s.weekday, meal: s.meal as "lunch" | "dinner", dishId: s.dish_id }))}
        dishes={dishes.filter((d) => d.is_active).map((d) => ({ value: d.id, label: d.name }))}
      />
    </>
  );
}
