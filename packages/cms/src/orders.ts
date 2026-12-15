import { z } from "zod";
import type { Db } from "./db";

/**
 * Orders & subscriptions. Rules (price, cut-off, Day Pause, roles) are enforced by
 * database functions; these wrappers validate input and map rows to views.
 */

export const ALLERGEN_CODES = ["D", "E", "F", "G", "S", "Se", "Sh", "N"] as const;
export const KITCHEN_STAGES = ["received", "prepping", "cooking", "packing", "on_the_way", "delivered"] as const;
export type KitchenStage = (typeof KITCHEN_STAGES)[number];
export const KITCHEN_STAGE_LABELS: Record<KitchenStage, string> = {
  received: "Order received",
  prepping: "Prepping",
  cooking: "Cooking",
  packing: "Packing",
  on_the_way: "On the way",
  delivered: "Delivered",
};

function rpcError(error: { message: string } | null, fallback: string): never | void {
  if (error) throw new Error(error.message || fallback);
}

/* ------------------------------------------------------------- customers */

/** Bangladesh mobile: 01XXXXXXXXX (operator digit 3-9), optional +88 / 88 prefix. */
export const BD_MOBILE = /^(?:\+?88)?01[3-9]\d{8}$/;
export const BD_MOBILE_MESSAGE = "Enter a Bangladesh mobile number, like 01712 345678";
/** Strip the spaces and dashes people type into phone numbers. */
export const normalisePhone = (value: string) => value.replace(/[\s-]/g, "");

/** Shown instead of raw database errors; the original is logged on the server. */
export const ORDER_FAILED_MESSAGE = "Something went wrong placing your order. Please try again, or message us.";

export const checkoutSchema = z.object({
  option: z.string().min(1, "Choose an option"),
  days: z.number("Choose a plan length").int().min(1, "Choose a plan length").max(60),
  startDate: z.iso.date("Choose a start date"),
  basmati: z.boolean(),
  paymentMethod: z.enum(["bkash", "nagad"], "Choose bKash or Nagad"),
  transactionId: z.string().trim().min(4, "Enter the Transaction ID from your payment").max(40, "That Transaction ID is too long"),
  name: z.string().trim().min(2, "Enter your name").max(80, "Use a shorter name (80 characters at most)"),
  phone: z
    .string()
    .transform(normalisePhone)
    .pipe(z.string().regex(BD_MOBILE, BD_MOBILE_MESSAGE)),
  address: z.string().trim().min(5, "Enter your full address").max(300, "Use a shorter address (300 characters at most)"),
  areaId: z.uuid("Choose your delivery area"),
  allergies: z.array(z.enum(ALLERGEN_CODES)).max(8),
  protein: z.enum(["paneer", "tofu"]),
  notes: z.string().trim().max(500, "Keep notes under 500 characters"),
  /** Pay the first day now (advance) and the rest in cash at the first delivery. */
  cashOnDelivery: z.boolean(),
});

/**
 * The advance for cash on first delivery: one day's share of the total, rounded
 * up. Mirrors public.cash_advance in the database, which decides the real amount.
 */
export function cashAdvance(total: number, days: number) {
  return Math.ceil(total / Math.max(days, 1));
}
export type CheckoutInput = z.infer<typeof checkoutSchema>;
export type CheckoutField = keyof CheckoutInput;
export type CheckoutFieldErrors = Partial<Record<CheckoutField, string>>;

/**
 * Validate checkout input and return every problem keyed by field (first
 * message per field), so the form can show each one under its input.
 */
export function validateCheckout(input: unknown): { ok: true; data: CheckoutInput } | { ok: false; fieldErrors: CheckoutFieldErrors } {
  const result = checkoutSchema.safeParse(input);
  if (result.success) return { ok: true, data: result.data };
  const fieldErrors: CheckoutFieldErrors = {};
  for (const issue of result.error.issues) {
    const field = issue.path[0];
    if (typeof field === "string" && field in checkoutSchema.shape && !fieldErrors[field as CheckoutField]) {
      fieldErrors[field as CheckoutField] = issue.message;
    }
  }
  return { ok: false, fieldErrors };
}

/**
 * An order the database refused. `userMessage` is safe to show the customer;
 * `message` keeps the raw database text for the server log.
 */
export class OrderError extends Error {
  constructor(
    readonly userMessage: string,
    readonly field?: CheckoutField,
    detail?: string,
  ) {
    super(detail ?? userMessage);
    this.name = "OrderError";
  }
}

/**
 * create_subscription raises plain-language messages for rule breaks
 * (errcode 22023 invalid value, P0002 not found, "Please sign in"). Anything
 * else (constraint names, network, permissions) becomes the generic message.
 */
function toOrderError(error: { message: string; code?: string }): OrderError {
  const { message, code } = error;
  const ours = code === "22023" || code === "P0002" || (code === "42501" && message === "Please sign in to order");
  if (!ours || !message) return new OrderError(ORDER_FAILED_MESSAGE, undefined, `${code ?? ""} ${message}`.trim());
  const field: CheckoutField | undefined = /start date|Saturday/i.test(message)
    ? "startDate"
    : /deliver to this area/i.test(message)
      ? "areaId"
      : /bKash or Nagad/i.test(message)
        ? "paymentMethod"
        : /cash on delivery/i.test(message)
          ? "cashOnDelivery"
          : undefined;
  return new OrderError(message, field, `${code} ${message}`);
}

export async function createSubscription(db: Db, input: unknown) {
  const v = checkoutSchema.parse(input);
  const { data, error } = await db.rpc("create_subscription", {
    p_option_slug: v.option,
    p_days: v.days,
    p_start_date: v.startDate,
    p_basmati: v.basmati,
    p_payment_method: v.paymentMethod,
    p_transaction_id: v.transactionId,
    p_customer_name: v.name,
    p_phone: v.phone,
    p_address: v.address,
    p_area_id: v.areaId,
    p_allergies: v.allergies,
    p_protein_preference: v.protein,
    p_notes: v.notes,
    p_cash_on_delivery: v.cashOnDelivery,
  });
  if (error) throw toOrderError(error);
  const row = data?.[0];
  if (!row) throw new OrderError(ORDER_FAILED_MESSAGE, undefined, "create_subscription returned no row");
  return { id: row.id, code: row.code, priceTotal: row.price_total, cashDue: row.cash_due };
}

export async function getCustomerProfile(db: Db) {
  const { data: claims } = await db.auth.getClaims();
  const userId = claims?.claims?.sub;
  if (!userId) return null;
  const { data, error } = await db
    .from("profiles")
    .select("id, full_name, phone, address, area_id, allergies, protein_preference, role")
    .eq("id", userId)
    .maybeSingle();
  if (error) throw new Error(`Loading profile: ${error.message}`);
  return data ? { ...data, email: (claims?.claims?.email as string | undefined) ?? "" } : null;
}

export interface DeliveryDayView {
  id: string;
  date: string;
  status: "scheduled" | "paused" | "delivered" | "missed";
}

export interface SubscriptionView {
  id: string;
  code: string;
  status: "pending_payment" | "active" | "completed" | "cancelled";
  optionName: string;
  optionSlug: string;
  kcalPerMeal: number;
  planDays: number;
  priceTotal: number;
  /** Cash still to pay at the first delivery (0 if paid in full or already collected). */
  cashOwed: number;
  basmati: boolean;
  startDate: string;
  createdAt: string;
  days: DeliveryDayView[];
}

/** Cash still owed on an order: nothing once staff have recorded it as collected. */
export const cashOwed = (s: { cash_due: number; cash_received_at: string | null }) => (s.cash_received_at ? 0 : s.cash_due);

/** The signed-in customer's plans, newest first (row level security limits the rows). */
export async function getMySubscriptions(db: Db): Promise<SubscriptionView[]> {
  const { data: claims } = await db.auth.getClaims();
  const userId = claims?.claims?.sub;
  if (!userId) return [];
  const { data, error } = await db
    .from("subscriptions")
    .select("id, code, status, plan_days, price_total, cash_due, cash_received_at, basmati, start_date, created_at, calorie_options(name, slug, kcal_per_meal), subscription_days(id, delivery_date, status)")
    .eq("customer_id", userId)
    .order("created_at", { ascending: false });
  if (error) throw new Error(`Loading plans: ${error.message}`);
  return (data ?? []).map((s) => ({
    id: s.id,
    code: s.code,
    status: s.status,
    optionName: s.calorie_options?.name ?? "",
    optionSlug: s.calorie_options?.slug ?? "",
    kcalPerMeal: s.calorie_options?.kcal_per_meal ?? 0,
    planDays: s.plan_days,
    priceTotal: s.price_total,
    cashOwed: cashOwed(s),
    basmati: s.basmati,
    startDate: s.start_date,
    createdAt: s.created_at,
    days: [...(s.subscription_days ?? [])]
      .sort((a, b) => a.delivery_date.localeCompare(b.delivery_date))
      .map((d) => ({ id: d.id, date: d.delivery_date, status: d.status })),
  }));
}

export async function setDayPaused(db: Db, dayId: string, paused: boolean) {
  const id = z.uuid().parse(dayId);
  const { error } = await db.rpc("set_day_paused", { p_day_id: id, p_paused: paused });
  rpcError(error, "Could not change this day");
}

export async function getKitchenProgress(db: Db, date: string) {
  const { data, error } = await db.from("kitchen_progress").select("meal, stage, updated_at").eq("service_date", date);
  if (error) throw new Error(`Loading kitchen progress: ${error.message}`);
  return Object.fromEntries((data ?? []).map((r) => [r.meal, r.stage as KitchenStage])) as Partial<Record<"lunch" | "dinner", KitchenStage>>;
}

/* ----------------------------------------------------------------- staff */

export async function listSubscriptions(db: Db, status?: SubscriptionView["status"]) {
  let query = db
    .from("subscriptions")
    .select("id, code, status, plan_days, price_total, cash_due, cash_received_at, basmati, start_date, created_at, paid_at, payment_method, transaction_id, customer_name, phone, address, allergies, protein_preference, notes, calorie_options(name), delivery_areas(name, route)")
    .order("created_at", { ascending: false })
    .limit(200);
  if (status) query = query.eq("status", status);
  const { data, error } = await query;
  if (error) throw new Error(`Loading orders: ${error.message}`);
  return data ?? [];
}

export async function confirmPayment(db: Db, subscriptionId: string) {
  const { error } = await db.rpc("confirm_payment", { p_subscription_id: z.uuid().parse(subscriptionId) });
  rpcError(error, "Could not confirm the payment");
}

export async function cancelSubscription(db: Db, subscriptionId: string) {
  const { error } = await db.rpc("cancel_subscription", { p_subscription_id: z.uuid().parse(subscriptionId) });
  rpcError(error, "Could not cancel the order");
}

/** Staff record (or undo) the cash collected at the first delivery. */
export async function setCashReceived(db: Db, subscriptionId: string, received: boolean) {
  const { error } = await db.rpc("set_cash_received", { p_subscription_id: z.uuid().parse(subscriptionId), p_received: received });
  rpcError(error, "Could not record the cash");
}

export interface KitchenRow {
  dayId: string;
  subscriptionId: string;
  /** Cash the delivery person should collect (0 = nothing to collect). */
  cashOwed: number;
  code: string;
  name: string;
  phone: string;
  address: string;
  area: string;
  route: string;
  option: string;
  optionSlug: string;
  allergies: string[];
  protein: string;
  basmati: boolean;
  status: DeliveryDayView["status"];
  notes: string;
}

/** Everyone receiving meals on a date, grouped later by option and route. */
export async function getKitchenSheet(db: Db, date: string): Promise<KitchenRow[]> {
  const day = z.iso.date().parse(date);
  const { data, error } = await db
    .from("subscription_days")
    .select("id, status, subscriptions!inner(id, code, status, cash_due, cash_received_at, customer_name, phone, address, allergies, protein_preference, basmati, notes, calorie_options(name, slug), delivery_areas(name, route))")
    .eq("delivery_date", day)
    .in("status", ["scheduled", "delivered", "missed"])
    .eq("subscriptions.status", "active");
  if (error) throw new Error(`Loading kitchen sheet: ${error.message}`);
  return (data ?? [])
    .map((d) => {
      const s = d.subscriptions;
      return {
        dayId: d.id,
        subscriptionId: s.id,
        cashOwed: cashOwed(s),
        code: s.code,
        name: s.customer_name,
        phone: s.phone,
        address: s.address,
        area: s.delivery_areas?.name ?? "",
        route: s.delivery_areas?.route ?? "",
        option: s.calorie_options?.name ?? "",
        optionSlug: s.calorie_options?.slug ?? "",
        allergies: s.allergies,
        protein: s.protein_preference,
        basmati: s.basmati,
        status: d.status,
        notes: s.notes,
      };
    })
    .sort((a, b) => a.route.localeCompare(b.route) || a.area.localeCompare(b.area) || a.name.localeCompare(b.name));
}

export async function setDayDelivered(db: Db, dayId: string, delivered: boolean) {
  const { error } = await db
    .from("subscription_days")
    .update({ status: delivered ? "delivered" : "scheduled" })
    .eq("id", z.uuid().parse(dayId));
  rpcError(error, "Could not update delivery");
}

export async function setKitchenStage(db: Db, date: string, meal: "lunch" | "dinner", stage: KitchenStage) {
  const { error } = await db
    .from("kitchen_progress")
    .upsert({ service_date: z.iso.date().parse(date), meal, stage: z.enum(KITCHEN_STAGES).parse(stage) });
  rpcError(error, "Could not update kitchen progress");
}

export async function getSalesSummary(db: Db) {
  const { data, error } = await db
    .from("subscriptions")
    .select("status, price_total, cash_due, cash_received_at, plan_days, paid_at, created_at, calorie_options(name)")
    .in("status", ["active", "completed", "pending_payment"]);
  if (error) throw new Error(`Loading sales: ${error.message}`);
  // Cash not yet collected isn't a sale yet: count only the money actually received.
  const rows = (data ?? []).map((r) => ({ ...r, price_total: r.status === "pending_payment" ? r.price_total : r.price_total - cashOwed(r) }));
  const paid = rows.filter((r) => r.status !== "pending_payment");
  const cashToCollect = (data ?? []).filter((r) => r.status === "active").reduce((sum, r) => sum + cashOwed(r), 0);
  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();
  const byOption = new Map<string, { revenue: number; plans: number }>();
  for (const r of paid) {
    const key = r.calorie_options?.name ?? "Unknown";
    const entry = byOption.get(key) ?? { revenue: 0, plans: 0 };
    entry.revenue += r.price_total;
    entry.plans += 1;
    byOption.set(key, entry);
  }
  return {
    revenueAllTime: paid.reduce((sum, r) => sum + r.price_total, 0),
    revenueThisMonth: paid.filter((r) => (r.paid_at ?? r.created_at) >= monthStart).reduce((sum, r) => sum + r.price_total, 0),
    activePlans: rows.filter((r) => r.status === "active").length,
    pendingPayments: rows.filter((r) => r.status === "pending_payment").length,
    pendingValue: rows.filter((r) => r.status === "pending_payment").reduce((sum, r) => sum + r.price_total - r.cash_due, 0),
    cashToCollect,
    byOption: [...byOption.entries()].map(([name, v]) => ({ name, ...v })).sort((a, b) => b.revenue - a.revenue),
  };
}

export async function listStaff(db: Db) {
  const { data, error } = await db.from("profiles").select("id, full_name, phone, role").not("role", "is", null).order("role");
  if (error) throw new Error(`Loading staff: ${error.message}`);
  return data ?? [];
}

export const STAFF_ROLES = ["owner", "editor", "kitchen", "packing", "delivery"] as const;
export type StaffRoleKey = (typeof STAFF_ROLES)[number];

export async function setStaffRole(db: Db, email: string, role: StaffRoleKey | null) {
  const { error } = await db.rpc("set_staff_role", {
    p_email: z.email("Enter a valid email").parse(email),
    p_role: role === null ? (null as never) : z.enum(STAFF_ROLES).parse(role),
  });
  rpcError(error, "Could not change the role");
}
