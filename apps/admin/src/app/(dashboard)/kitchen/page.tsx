import { getKitchenProgress, getKitchenSheet } from "@salora/cms/orders";
import { getMenuSlots, getSettingsData, listDishes } from "@salora/cms/mutations";
import { parseSiteSettings } from "@salora/cms/settings";
import { addDays, dhakaToday, formatDay, nextDeliveryDate, rotationWeek, weekday } from "@salora/core/dates";
import { requireRole } from "@/lib/auth";
import { PageHeader } from "@/components/page-header";
import { KitchenBoard } from "./kitchen-board";

export default async function KitchenPage({ searchParams }: PageProps<"/kitchen">) {
  const { date: requested } = await searchParams;
  const { db, profile } = await requireRole();
  const today = dhakaToday();
  const date = typeof requested === "string" && /^\d{4}-\d{2}-\d{2}$/.test(requested) ? requested : nextDeliveryDate(today);

  const [rows, progress, slots, dishes, settingsData] = await Promise.all([
    getKitchenSheet(db, date),
    getKitchenProgress(db, date),
    getMenuSlots(db),
    listDishes(db),
    getSettingsData(db),
  ]);
  const { orders, currency } = parseSiteSettings(settingsData);
  const week = rotationWeek(date, /^\d{4}-\d{2}-\d{2}$/.test(orders.menuStartDate) ? orders.menuStartDate : "2026-12-06", orders.menuWeeks ?? 3);
  const dishName = (meal: "lunch" | "dinner") => {
    const slot = slots.find((s) => s.week === week && s.weekday === weekday(date) && s.meal === meal);
    return dishes.find((d) => d.id === slot?.dish_id)?.name ?? "No dish set";
  };

  return (
    <>
      <PageHeader
        title={`Kitchen · ${formatDay(date)}`}
        description={`Week ${week} of the menu. ${rows.length} member${rows.length === 1 ? "" : "s"}, ${rows.length * 2} meals.`}
      />
      <KitchenBoard
        date={date}
        prevDate={addDays(date, weekday(addDays(date, -1)) === 6 ? -2 : -1)}
        nextDate={nextDeliveryDate(addDays(date, 1))}
        today={today}
        rows={rows}
        progress={progress}
        dishes={{ lunch: dishName("lunch"), dinner: dishName("dinner") }}
        canSeeContacts={profile.role !== "kitchen"}
        currency={currency}
      />
    </>
  );
}
