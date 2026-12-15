import { listSubscriptions, type SubscriptionView } from "@salora/cms/orders";
import { getSettingsData } from "@salora/cms/mutations";
import { parseSiteSettings } from "@salora/cms/settings";
import { requireEditor } from "@/lib/auth";
import { PageHeader } from "@/components/page-header";
import { LinkTabs } from "@/components/link-tabs";
import { OrderRow } from "./order-row";

const FILTERS: { value: SubscriptionView["status"] | "all"; label: string }[] = [
  { value: "pending_payment", label: "To confirm" },
  { value: "active", label: "Active" },
  { value: "completed", label: "Completed" },
  { value: "cancelled", label: "Cancelled" },
  { value: "all", label: "All" },
];

export default async function OrdersPage({ searchParams }: PageProps<"/orders">) {
  const { status } = await searchParams;
  const filter = FILTERS.find((f) => f.value === status)?.value ?? "pending_payment";
  const { db } = await requireEditor();
  const [rows, settingsData] = await Promise.all([listSubscriptions(db, filter === "all" ? undefined : filter), getSettingsData(db)]);
  const { currency } = parseSiteSettings(settingsData);

  return (
    <>
      <PageHeader title="Orders" description="Check each bKash/Nagad Transaction ID in your payment app, then confirm. Confirming creates the delivery days. Cash orders: confirm the advance, then mark the cash received when the delivery person collects it." />
      <nav aria-label="Order status" className="mb-6">
        <LinkTabs value={filter} tabs={FILTERS.map((f) => ({ value: f.value, label: f.label, href: `/orders?status=${f.value}` }))} />
      </nav>
      {rows.length === 0 ? (
        <p className="rounded-tile bg-sand p-6 text-ink-muted">No orders here.</p>
      ) : (
        <ul className="space-y-3">
          {rows.map((o) => (
            <li key={o.id}>
              <OrderRow
                order={{
                  id: o.id,
                  code: o.code,
                  status: o.status,
                  option: o.calorie_options?.name ?? "",
                  planDays: o.plan_days,
                  total: o.price_total,
                  cashDue: o.cash_due,
                  cashReceived: Boolean(o.cash_received_at),
                  basmati: o.basmati,
                  startDate: o.start_date,
                  createdAt: o.created_at,
                  payment: `${o.payment_method === "bkash" ? "bKash" : "Nagad"} · ${o.transaction_id}`,
                  name: o.customer_name,
                  phone: o.phone,
                  address: o.address,
                  area: o.delivery_areas ? `${o.delivery_areas.name}${o.delivery_areas.route ? ` (Route ${o.delivery_areas.route})` : ""}` : "",
                  allergies: o.allergies,
                  protein: o.protein_preference,
                  notes: o.notes,
                }}
                currency={currency}
              />
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
