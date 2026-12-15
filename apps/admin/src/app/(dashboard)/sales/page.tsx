import { getSalesSummary } from "@salora/cms/orders";
import { getSettingsData } from "@salora/cms/mutations";
import { parseSiteSettings } from "@salora/cms/settings";
import { formatMoney } from "@salora/core/format";
import { requireEditor } from "@/lib/auth";
import { PageHeader } from "@/components/page-header";

export default async function SalesPage() {
  const { db } = await requireEditor();
  const [summary, settingsData] = await Promise.all([getSalesSummary(db), getSettingsData(db)]);
  const { currency } = parseSiteSettings(settingsData);
  const max = Math.max(1, ...summary.byOption.map((o) => o.revenue));
  const money = (n: number) => formatMoney(n, currency);

  const cards = [
    { label: "Sales this month", value: money(summary.revenueThisMonth), help: "Confirmed payments" },
    { label: "Active plans", value: String(summary.activePlans), help: "Members receiving meals" },
    { label: "Waiting to confirm", value: String(summary.pendingPayments), help: `${money(summary.pendingValue)} to check` },
    { label: "Cash to collect", value: money(summary.cashToCollect), help: "Due at first deliveries" },
    { label: "All-time sales", value: money(summary.revenueAllTime), help: "Since launch" },
  ];

  return (
    <>
      <PageHeader title="Sales" description="Confirmed plan payments. Unconfirmed orders and cash not yet collected are not counted." />
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((c) => (
          <li key={c.label} className="rounded-card border border-line bg-white p-6">
            <p className="text-eyebrow text-gold">{c.label}</p>
            <p className="mt-1 text-title text-brand">{c.value}</p>
            <p className="text-small text-ink-muted">{c.help}</p>
          </li>
        ))}
      </ul>

      <section className="mt-10" aria-labelledby="by-option">
        <h2 id="by-option" className="mb-4 text-heading">
          Sales by option
        </h2>
        {summary.byOption.length === 0 ? (
          <p className="rounded-tile bg-sand p-6 text-ink-muted">No confirmed sales yet.</p>
        ) : (
          <table className="w-full text-small">
            <thead className="sr-only">
              <tr>
                <th>Option</th>
                <th>Share</th>
                <th>Plans</th>
                <th>Sales</th>
              </tr>
            </thead>
            <tbody>
              {summary.byOption.map((o) => (
                <tr key={o.name} className="border-b border-line">
                  <th scope="row" className="w-28 py-3 text-left font-semibold text-ink">
                    {o.name}
                  </th>
                  <td className="py-3 pr-4">
                    <div className="h-3 rounded-full bg-sand">
                      <div className="h-3 rounded-full bg-brand" style={{ width: `${(o.revenue / max) * 100}%` }} />
                    </div>
                  </td>
                  <td className="w-20 py-3 text-right text-ink-muted">{o.plans} plans</td>
                  <td className="w-32 py-3 text-right font-semibold text-ink">{money(o.revenue)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </>
  );
}
