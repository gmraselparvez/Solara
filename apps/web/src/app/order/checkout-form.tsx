"use client";

import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import { Banner } from "@astryxdesign/core/Banner";
import { Button } from "@astryxdesign/core/Button";
import { CheckboxInput } from "@astryxdesign/core/CheckboxInput";
import { SegmentedControl, SegmentedControlItem } from "@astryxdesign/core/SegmentedControl";
import { Selector } from "@astryxdesign/core/Selector";
import { TextArea } from "@astryxdesign/core/TextArea";
import { TextInput } from "@astryxdesign/core/TextInput";
import type { CalorieOptionView, DeliveryAreaView } from "@salora/cms/queries";
import { cashAdvance, validateCheckout, type CheckoutField, type CheckoutFieldErrors } from "@salora/cms/orders";
import { formatDay, nextDeliveryDate } from "@salora/core/dates";
import { formatMoney, type CurrencyConfig } from "@salora/core/format";
import { cn } from "@salora/ui/lib/cn";
import type { ContactLink } from "@/lib/contact-link";
import { OptionSwitch } from "@/components/option-switch";
import { placeOrderAction } from "./actions";

const ALLERGENS = [
  ["D", "Dairy"],
  ["E", "Egg"],
  ["F", "Fish"],
  ["G", "Gluten"],
  ["S", "Soy"],
  ["Se", "Sesame"],
  ["Sh", "Shellfish"],
  ["N", "Nuts"],
] as const;

/** Saved while the customer switches to the bKash/Nagad app; cleared once the order is placed. */
const DRAFT_KEY = "salora-checkout-draft-v1";

/** Fields in the order they appear, so focus goes to the first problem on the page. */
const FIELD_ORDER: CheckoutField[] = ["option", "days", "startDate", "name", "phone", "areaId", "address", "allergies", "protein", "notes", "cashOnDelivery", "paymentMethod", "transactionId"];

const FIELD_LABELS: Partial<Record<CheckoutField, string>> = {
  option: "Option",
  days: "Plan length",
  startDate: "Start date",
  name: "Full name",
  phone: "Mobile",
  areaId: "Delivery area",
  address: "Full address",
  notes: "Notes",
  cashOnDelivery: "How to pay",
  paymentMethod: "Pay with",
  transactionId: "Transaction ID",
};

interface Initial {
  option: string;
  days: number;
  name: string;
  phone: string;
  address: string;
  areaId: string;
  allergies: string[];
  protein: "paneer" | "tofu";
}

interface FormState extends Initial {
  basmati: boolean;
  startDate: string;
  payment: "bkash" | "nagad";
  /** Pay the first day now and the rest in cash at the first delivery. */
  cashOnDelivery: boolean;
  transactionId: string;
  notes: string;
}

/** "20" → "8 pm" */
function formatHour(hour: number) {
  const h = ((hour % 24) + 24) % 24;
  return `${h % 12 || 12} ${h < 12 ? "am" : "pm"}`;
}

export function CheckoutForm({
  options,
  areas,
  currency,
  orders,
  earliestStart,
  initial,
  contact,
}: {
  options: CalorieOptionView[];
  areas: DeliveryAreaView[];
  currency: CurrencyConfig;
  orders: { basmatiPerDay: number; bkashNumber: string; nagadNumber: string; cashOnDelivery: boolean; paymentInstructions: string; pauseCutoffHour: number };
  earliestStart: string;
  initial: Initial;
  contact: ContactLink;
}) {
  const initialOption = options.find((o) => o.slug === initial.option) ?? options[0];
  const [form, setForm] = useState<FormState>(() => ({
    ...initial,
    option: initialOption?.slug ?? "",
    days: initialOption?.prices.some((p) => p.days === initial.days) ? initial.days : (initialOption?.prices.at(-1)?.days ?? 0),
    basmati: false,
    startDate: earliestStart,
    payment: "bkash",
    cashOnDelivery: false,
    transactionId: "",
    notes: "",
  }));
  const [fieldErrors, setFieldErrors] = useState<CheckoutFieldErrors>({});
  const [error, setError] = useState<string | null>(null);
  const [focusRequest, setFocusRequest] = useState<{ field: CheckoutField; n: number } | null>(null);
  const [placed, setPlaced] = useState<{ code: string; total: number; cashDue: number; startDate: string } | null>(null);
  const [copied, setCopied] = useState(false);
  const [pending, start] = useTransition();
  const startDateRef = useRef<HTMLInputElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const phoneRef = useRef<HTMLInputElement>(null);
  const areaRef = useRef<HTMLButtonElement>(null);
  const addressRef = useRef<HTMLTextAreaElement>(null);
  const notesRef = useRef<HTMLTextAreaElement>(null);
  const transactionRef = useRef<HTMLInputElement>(null);

  /** False until the saved draft has been read, so the empty first render never overwrites it. */
  const [draftLoaded, setDraftLoaded] = useState(false);

  // Restore a draft saved before the customer left to pay (bKash/Nagad app).
  useEffect(() => {
    let draft: Partial<FormState> | null = null;
    try {
      draft = JSON.parse(sessionStorage.getItem(DRAFT_KEY) ?? "null") as Partial<FormState> | null;
    } catch {
      draft = null;
    }
    // sessionStorage only exists in the browser, so the draft can only be read after hydration.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setDraftLoaded(true);
    if (!draft || typeof draft !== "object") return;
    const saved = draft;
    const savedOption = options.find((o) => o.slug === saved.option);
    setForm((f) => ({
      ...f,
      ...saved,
      option: savedOption ? savedOption.slug : f.option,
      days: savedOption?.prices.some((p) => p.days === saved.days) ? (saved.days as number) : f.days,
      startDate: typeof saved.startDate === "string" && saved.startDate >= earliestStart ? saved.startDate : earliestStart,
      allergies: Array.isArray(saved.allergies) ? saved.allergies : f.allergies,
    }));
  }, [options, earliestStart]);

  useEffect(() => {
    if (placed || !draftLoaded) return;
    try {
      sessionStorage.setItem(DRAFT_KEY, JSON.stringify(form));
    } catch {
      /* private mode or storage full: the form still works, it just isn't saved */
    }
  }, [form, placed, draftLoaded]);

  // Move focus to the first invalid field once its error message has rendered.
  useEffect(() => {
    if (!focusRequest) return;
    const refs: Partial<Record<CheckoutField, React.RefObject<HTMLElement | null>>> = {
      startDate: startDateRef,
      name: nameRef,
      phone: phoneRef,
      areaId: areaRef,
      address: addressRef,
      notes: notesRef,
      transactionId: transactionRef,
    };
    const el = refs[focusRequest.field]?.current;
    el?.focus();
    el?.scrollIntoView({ block: "center", behavior: "smooth" });
  }, [focusRequest]);

  const option = options.find((o) => o.slug === form.option) ?? options[0];
  const { days, basmati } = form;
  const price = option?.prices.find((p) => p.days === days);
  const total = useMemo(() => (price ? price.total + (basmati ? orders.basmatiPerDay * days : 0) : 0), [price, basmati, orders.basmatiPerDay, days]);
  // Cash on first delivery: the first day's share now, the rest in cash (the database sets the real amounts).
  const payCash = orders.cashOnDelivery && form.cashOnDelivery;
  const advance = cashAdvance(total, days);
  const payNow = payCash ? advance : total;
  const payNumber = (form.payment === "bkash" ? orders.bkashNumber : orders.nagadNumber).trim();
  const canPay = Boolean(payNumber);
  const methodName = form.payment === "bkash" ? "bKash" : "Nagad";
  const otherMethod = form.payment === "bkash" ? (orders.nagadNumber.trim() ? "Nagad" : null) : orders.bkashNumber.trim() ? "bKash" : null;

  function update<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((f) => ({ ...f, [key]: value }));
    const field = (key === "payment" ? "paymentMethod" : key) as CheckoutField;
    if (fieldErrors[field]) {
      const next = { ...fieldErrors };
      delete next[field];
      setFieldErrors(next);
      // Once every highlighted field is fixed, drop the summary too.
      if (Object.keys(next).length === 0) setError(null);
    }
  }

  function showErrors(errors: CheckoutFieldErrors, message: string) {
    setFieldErrors(errors);
    setError(message);
    const first = FIELD_ORDER.find((f) => errors[f]);
    if (first) setFocusRequest((r) => ({ field: first, n: (r?.n ?? 0) + 1 }));
  }

  const statusFor = (field: CheckoutField) => (fieldErrors[field] ? { type: "error" as const, message: fieldErrors[field] } : undefined);

  if (placed) {
    return (
      <div className="mt-8 max-w-xl space-y-4">
        <Banner
          status="success"
          role="alert"
          title={`Order ${placed.code} received`}
          description={
            placed.cashDue > 0
              ? `We'll confirm your ${formatMoney(placed.total - placed.cashDue, currency)} advance within 1 hour and your plan will appear in My SALORA. Please keep ${formatMoney(placed.cashDue, currency)} in cash ready for your first delivery on ${formatDay(placed.startDate)}.`
              : `We'll confirm your ${formatMoney(placed.total, currency)} payment within 1 hour and your plan will appear in My SALORA.`
          }
        />
        <Button label="Go to My SALORA" href="/account" variant="primary" size="lg" />
      </div>
    );
  }

  if (!option) return <p className="mt-6 text-ink-muted">Plans are being updated. Please check back soon.</p>;

  const errorList = FIELD_ORDER.filter((f) => fieldErrors[f]);

  return (
    <form
      noValidate
      className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[1.4fr_1fr] lg:gap-12"
      onSubmit={(e) => {
        e.preventDefault();
        if (!canPay || pending) return;
        const input = {
          option: option.slug,
          days,
          startDate: form.startDate,
          basmati,
          paymentMethod: form.payment,
          cashOnDelivery: payCash,
          transactionId: form.transactionId,
          name: form.name,
          phone: form.phone,
          address: form.address,
          areaId: form.areaId,
          allergies: form.allergies,
          protein: form.protein,
          notes: form.notes,
        };
        const checked = validateCheckout(input);
        if (!checked.ok) {
          showErrors(checked.fieldErrors, "Please check the highlighted fields.");
          return;
        }
        setFieldErrors({});
        setError(null);
        start(async () => {
          const result = await placeOrderAction(input);
          if (result.ok) {
            try {
              sessionStorage.removeItem(DRAFT_KEY);
            } catch {
              /* ignore */
            }
            setPlaced({ code: result.code, total: result.total, cashDue: result.cashDue, startDate: form.startDate });
          } else showErrors(result.fieldErrors ?? {}, result.error);
        });
      }}
    >
      <div className="space-y-8">
        <Step title="1. Your plan">
          <OptionSwitch
            label="Option"
            options={options}
            value={option.slug}
            onChange={(slug) => {
              const next = options.find((o) => o.slug === slug);
              setForm((f) => ({
                ...f,
                option: slug,
                days: next && !next.prices.some((p) => p.days === f.days) ? (next.prices.at(-1)?.days ?? 0) : f.days,
              }));
            }}
          />
          <ul className="mt-4 grid gap-3 sm:grid-cols-3">
            {option.prices.map((p) => (
              <li key={p.days}>
                <button
                  type="button"
                  aria-pressed={days === p.days}
                  onClick={() => update("days", p.days)}
                  className={cn(
                    "w-full rounded-tile border bg-white p-4 text-left transition-colors",
                    days === p.days ? "border-brand ring-2 ring-brand/15" : "border-line hover:border-brand/40",
                  )}
                >
                  <span className="block text-eyebrow text-gold">{p.label}</span>
                  <span className="block text-heading text-brand">{formatMoney(p.total, currency)}</span>
                  <span className="block text-caption text-ink-muted">{formatMoney(p.perDay, currency)} a day</span>
                </button>
              </li>
            ))}
          </ul>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <label className="block text-small">
              <span className="mb-1.5 block font-semibold">Start date</span>
              <input
                ref={startDateRef}
                type="date"
                required
                min={earliestStart}
                value={form.startDate}
                onChange={(e) => update("startDate", e.target.value ? nextDeliveryDate(e.target.value) : earliestStart)}
                aria-invalid={fieldErrors.startDate ? true : undefined}
                aria-describedby={fieldErrors.startDate ? "startDate-error startDate-hint" : "startDate-hint"}
                className={cn(
                  "h-11 w-full rounded-[var(--radius-element)] border bg-white px-3",
                  fieldErrors.startDate ? "border-red-700" : "border-line",
                )}
              />
              {fieldErrors.startDate ? (
                <span id="startDate-error" className="mt-1 block text-caption font-medium text-red-700">
                  {fieldErrors.startDate}
                </span>
              ) : null}
              <span id="startDate-hint" className="mt-1 block text-caption text-ink-muted">
                Sunday to Friday. Earliest: {formatDay(earliestStart)}
              </span>
            </label>
            <div className="sm:pt-7">
              <CheckboxInput
                label={`Basmati instead of brown rice (+ ${formatMoney(orders.basmatiPerDay, currency)} a day)`}
                value={basmati}
                onChange={(v) => update("basmati", v)}
              />
            </div>
          </div>
        </Step>

        <Step title="2. Delivery">
          <div className="grid gap-4 sm:grid-cols-2">
            <TextInput
              ref={nameRef}
              label="Full name"
              value={form.name}
              onChange={(v) => update("name", v)}
              autoComplete="name"
              status={statusFor("name")}
              isRequired
              width="100%"
            />
            <TextInput
              ref={phoneRef}
              label="Mobile"
              type="tel"
              value={form.phone}
              onChange={(v) => update("phone", v)}
              autoComplete="tel"
              placeholder="01712 345678"
              status={statusFor("phone")}
              isRequired
              width="100%"
            />
          </div>
          <Selector
            ref={areaRef}
            label="Delivery area"
            value={form.areaId}
            onChange={(v) => update("areaId", v)}
            placeholder="Choose your area"
            options={areas.map((a) => ({ value: a.id, label: a.name, description: a.route ? `Route ${a.route}` : undefined }))}
            status={statusFor("areaId")}
            isRequired
            width="100%"
          />
          <TextArea
            ref={addressRef}
            label="Full address and landmark"
            value={form.address}
            onChange={(v) => update("address", v)}
            autoComplete="street-address"
            rows={2}
            status={statusFor("address")}
            isRequired
            width="100%"
          />
          <p className="text-small text-ink-muted">
            Area not listed? We don&apos;t deliver there yet.{" "}
            <MessageLink contact={contact}>Message us</MessageLink> to join the waiting list.
          </p>
        </Step>

        <Step title="3. Food preferences">
          <fieldset>
            <legend className="mb-2 text-small font-semibold">Allergies (we confirm with you before the first delivery)</legend>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {ALLERGENS.map(([code, label]) => (
                <CheckboxInput
                  key={code}
                  label={label}
                  value={form.allergies.includes(code)}
                  onChange={(on) => update("allergies", on ? [...form.allergies, code] : form.allergies.filter((a) => a !== code))}
                />
              ))}
            </div>
          </fieldset>
          <SegmentedControl label="Paneer or tofu in Paneer/Tofu dishes" value={form.protein} onChange={(v) => update("protein", v as "paneer" | "tofu")}>
            <SegmentedControlItem value="paneer" label="Paneer" />
            <SegmentedControlItem value="tofu" label="Tofu" />
          </SegmentedControl>
          <TextArea
            ref={notesRef}
            label="Notes for the kitchen (optional)"
            value={form.notes}
            onChange={(v) => update("notes", v)}
            rows={2}
            status={statusFor("notes")}
            width="100%"
          />
        </Step>
      </div>

      <aside className="h-fit space-y-4 rounded-card border-2 border-brand bg-white p-6 lg:sticky lg:top-24">
        <h2 className="text-heading text-brand">Summary</h2>
        <dl className="divide-y divide-dashed divide-line text-small">
          <Row label="Option" value={`${option.name} · ${option.kcalPerMeal} kcal a meal`} />
          <Row label="Plan" value={`${days} days · ${days * 2} meals`} />
          <Row label="Starts" value={formatDay(form.startDate)} />
          <Row label="Rice" value={basmati ? "Basmati" : "Brown rice"} />
          <Row label="Delivery" value="Included" />
          <div className="flex justify-between py-3 text-body">
            <dt className="font-semibold">Total</dt>
            <dd className="text-heading text-brand">{formatMoney(total, currency)}</dd>
          </div>
          {payCash ? (
            <>
              <Row label="Pay now" value={formatMoney(advance, currency)} />
              <Row label="Cash at first delivery" value={formatMoney(total - advance, currency)} />
            </>
          ) : null}
        </dl>

        {orders.cashOnDelivery ? (
          <fieldset>
            <legend className="mb-2 text-small font-semibold">How would you like to pay?</legend>
            <div className="grid gap-2">
              <PayChoice
                selected={!form.cashOnDelivery}
                onSelect={() => update("cashOnDelivery", false)}
                title="Pay in full now"
                detail={`${formatMoney(total, currency)} by bKash or Nagad`}
              />
              <PayChoice
                selected={form.cashOnDelivery}
                onSelect={() => update("cashOnDelivery", true)}
                title="Pay 1 day now, the rest in cash"
                detail={`${formatMoney(advance, currency)} now, ${formatMoney(total - advance, currency)} in cash with your first meal`}
              />
            </div>
          </fieldset>
        ) : null}

        <SegmentedControl label="Pay with" value={form.payment} onChange={(v) => update("payment", v as "bkash" | "nagad")} layout="fill">
          <SegmentedControlItem value="bkash" label="bKash" />
          <SegmentedControlItem value="nagad" label="Nagad" />
        </SegmentedControl>

        {canPay ? (
          <>
            <div className="rounded-tile bg-sand p-4 text-small">
              <p>
                Send <strong>{formatMoney(payNow, currency)}</strong> to this {methodName} number:
              </p>
              <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
                <span className="text-figure tracking-wide text-brand">{payNumber}</span>
                <Button
                  label={copied ? "Copied" : "Copy number"}
                  variant="secondary"
                  size="lg"
                  onClick={() => {
                    void navigator.clipboard?.writeText(payNumber).then(
                      () => {
                        setCopied(true);
                        window.setTimeout(() => setCopied(false), 2000);
                      },
                      () => {},
                    );
                  }}
                />
              </div>
              <span className="sr-only" aria-live="polite">
                {copied ? "Number copied" : ""}
              </span>
              {orders.paymentInstructions ? <p className="mt-2 text-ink-muted">{orders.paymentInstructions}</p> : null}
            </div>
            <TextInput
              ref={transactionRef}
              label="Transaction ID"
              value={form.transactionId}
              onChange={(v) => update("transactionId", v)}
              autoComplete="off"
              status={statusFor("transactionId")}
              isRequired
              width="100%"
            />
          </>
        ) : (
          <div className="rounded-tile border border-line bg-sand p-4 text-small text-ink">
            {otherMethod ? (
              <>
                <p className="font-semibold">{methodName} payment is coming soon.</p>
                <p className="mt-1">
                  Choose {otherMethod} above, or <MessageLink contact={contact}>message us</MessageLink> to book your slot.
                </p>
              </>
            ) : (
              <>
                <p className="font-semibold">Online payment details are coming soon.</p>
                <p className="mt-1">
                  <MessageLink contact={contact}>Message us</MessageLink> to book your slot.
                </p>
              </>
            )}
          </div>
        )}

        <div role="alert" aria-atomic="true">
          {error ? (
            <Banner status="error" title="Order not placed" description={error} />
          ) : null}
          {error && errorList.length > 1 ? (
            <ul className="mt-2 list-disc space-y-0.5 pl-5 text-small text-ink">
              {errorList.map((f) => (
                <li key={f}>
                  {FIELD_LABELS[f] ?? f}: {fieldErrors[f]}
                </li>
              ))}
            </ul>
          ) : null}
        </div>
        <Button
          label={payCash ? `Place order · ${formatMoney(advance, currency)} now` : `Place order · ${formatMoney(total, currency)}`}
          type="submit"
          variant="primary"
          size="lg"
          isLoading={pending}
          isDisabled={!canPay}
          width="100%"
        />
        <p className="text-caption text-ink-muted">
          Pause any day before {formatHour(orders.pauseCutoffHour)} the evening before and the day moves to the end of your plan.{" "}
          {/* TODO(founder): confirm refund policy */}
          Full refund if we can&apos;t start on your date.
        </p>
      </aside>
    </form>
  );
}

function MessageLink({ contact, children }: { contact: ContactLink; children: React.ReactNode }) {
  return (
    <a
      href={contact.href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`${contact.label} (opens in a new tab)`}
      className="font-semibold text-brand underline underline-offset-2 hover:no-underline"
    >
      {children}
    </a>
  );
}

function Step({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="space-y-4">
      <h2 className="text-heading text-brand">{title}</h2>
      {children}
    </section>
  );
}

/** One payment choice: a large tappable card, like the plan-length buttons. */
function PayChoice({ selected, onSelect, title, detail }: { selected: boolean; onSelect: () => void; title: string; detail: string }) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onSelect}
      className={cn(
        "w-full rounded-tile border bg-white p-3 text-left transition-colors",
        selected ? "border-brand ring-2 ring-brand/15" : "border-line hover:border-brand/40",
      )}
    >
      <span className="block text-small font-semibold text-ink">{title}</span>
      <span className="block text-caption text-ink-muted">{detail}</span>
    </button>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-4 py-2">
      <dt className="text-ink-muted">{label}</dt>
      <dd className="text-right font-medium text-ink">{value}</dd>
    </div>
  );
}
