"use client";

import { useState, useTransition } from "react";
import { Badge } from "@astryxdesign/core/Badge";
import { Button } from "@astryxdesign/core/Button";
import { formatDay } from "@salora/core/dates";
import { formatMoney, type CurrencyConfig } from "@salora/core/format";
import { cancelOrderAction, confirmPaymentAction, setCashReceivedAction } from "@/actions/operations";
import { SaveStatus, type SaveState } from "@/components/forms/save-status";

interface Order {
  id: string;
  code: string;
  status: "pending_payment" | "active" | "completed" | "cancelled";
  option: string;
  planDays: number;
  total: number;
  /** Cash to collect at the first delivery (0 = paid in full online). */
  cashDue: number;
  cashReceived: boolean;
  basmati: boolean;
  startDate: string;
  createdAt: string;
  payment: string;
  name: string;
  phone: string;
  address: string;
  area: string;
  allergies: string[];
  protein: string;
  notes: string;
}

const ALLERGEN_NAMES: Record<string, string> = { D: "Dairy", E: "Egg", F: "Fish", G: "Gluten", S: "Soy", Se: "Sesame", Sh: "Shellfish", N: "Nuts" };

const STATUS = {
  pending_payment: { label: "To confirm", variant: "warning" },
  active: { label: "Active", variant: "success" },
  completed: { label: "Completed", variant: "neutral" },
  cancelled: { label: "Cancelled", variant: "error" },
} as const;

export function OrderRow({ order, currency }: { order: Order; currency: CurrencyConfig }) {
  const [status, setStatus] = useState<SaveState>(null);
  const [confirmCancel, setConfirmCancel] = useState(false);
  const [pending, start] = useTransition();
  const hasCash = order.cashDue > 0;
  const run = (fn: () => Promise<{ ok: boolean; error?: string }>, success: string) =>
    start(async () => {
      const r = await fn();
      setStatus(r.ok ? { type: "success", message: success } : { type: "error", message: r.error ?? "Failed" });
    });

  return (
    <article className="rounded-card border border-line bg-white p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-eyebrow text-gold">
            {order.code} · {new Date(order.createdAt).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" })}
          </p>
          <h2 className="mt-0.5 text-heading text-ink">
            {order.name} · {order.option} {order.planDays} days
          </h2>
          <p className="text-small text-ink-muted">
            {formatMoney(order.total, currency)} · {order.payment} · starts {formatDay(order.startDate)}
            {order.basmati ? " · basmati" : ""}
          </p>
          {hasCash ? (
            <p className="mt-1 text-small text-ink">
              Advance {formatMoney(order.total - order.cashDue, currency)} online · <strong>{formatMoney(order.cashDue, currency)} cash</strong> at first delivery
              {order.cashReceived ? " (collected)" : " (not collected yet)"}
            </p>
          ) : null}
        </div>
        <div className="flex flex-wrap gap-2">
          {hasCash && order.status !== "cancelled" ? (
            <Badge variant={order.cashReceived ? "success" : "warning"} label={order.cashReceived ? "Cash collected" : "Cash due"} />
          ) : null}
          <Badge variant={STATUS[order.status].variant} label={STATUS[order.status].label} />
        </div>
      </div>
      <dl className="mt-3 grid gap-x-6 gap-y-1 text-small sm:grid-cols-2">
        <Detail label="Phone" value={order.phone} />
        <Detail label="Area" value={order.area} />
        <Detail label="Address" value={order.address} />
        <Detail label="Allergies" value={order.allergies.length ? order.allergies.map((a) => ALLERGEN_NAMES[a] ?? a).join(", ") : "None"} highlight={order.allergies.length > 0} />
        <Detail label="Paneer/Tofu" value={order.protein} />
        {order.notes ? <Detail label="Notes" value={order.notes} /> : null}
      </dl>
      {order.status === "pending_payment" || order.status === "active" ? (
        <div className="mt-4 flex flex-wrap gap-2 border-t border-line pt-3">
          {order.status === "pending_payment" ? (
            <Button
              label={hasCash ? "Advance received: confirm" : "Payment received: confirm"}
              variant="primary"
              size="sm"
              isLoading={pending}
              onClick={() => run(() => confirmPaymentAction(order.id), "Confirmed. Delivery days created.")}
            />
          ) : null}
          {order.status === "active" && hasCash ? (
            order.cashReceived ? (
              <Button label="Undo cash received" variant="ghost" size="sm" isLoading={pending} onClick={() => run(() => setCashReceivedAction(order.id, false), "Cash marked as not collected.")} />
            ) : (
              <Button label={`Cash received: ${formatMoney(order.cashDue, currency)}`} variant="primary" size="sm" isLoading={pending} onClick={() => run(() => setCashReceivedAction(order.id, true), "Cash recorded.")} />
            )
          ) : null}
          {confirmCancel ? (
            <>
              <Button label="Yes, cancel order" variant="destructive" size="sm" onClick={() => run(() => cancelOrderAction(order.id), "Order cancelled. Remaining days removed.")} />
              <Button label="Keep order" variant="ghost" size="sm" onClick={() => setConfirmCancel(false)} />
            </>
          ) : (
            <Button label="Cancel order" variant="ghost" size="sm" onClick={() => setConfirmCancel(true)} />
          )}
        </div>
      ) : null}
      <div className="mt-2">
        <SaveStatus state={status} />
      </div>
    </article>
  );
}

function Detail({ label, value, highlight = false }: { label: string; value: string; highlight?: boolean }) {
  return (
    <div className="flex gap-2">
      <dt className="w-24 shrink-0 text-ink-muted">{label}</dt>
      <dd className={highlight ? "font-semibold text-[var(--color-text-error)]" : "text-ink"}>{value}</dd>
    </div>
  );
}
