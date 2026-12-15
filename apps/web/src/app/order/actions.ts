"use server";

import { createClient } from "@salora/database/server";
import { createSubscription, OrderError, ORDER_FAILED_MESSAGE, validateCheckout, type CheckoutFieldErrors } from "@salora/cms/orders";

export type PlaceOrderResult =
  | { ok: true; code: string; total: number; cashDue: number }
  | { ok: false; error: string; fieldErrors?: CheckoutFieldErrors };

/**
 * Checkout. Validation problems come back keyed by field so the form can show
 * each one under its input; database errors are logged here and replaced with
 * a message the customer can act on.
 */
export async function placeOrderAction(input: unknown): Promise<PlaceOrderResult> {
  const checked = validateCheckout(input);
  if (!checked.ok) return { ok: false, error: "Please check the highlighted fields.", fieldErrors: checked.fieldErrors };

  try {
    const supabase = await createClient();
    const order = await createSubscription(supabase, checked.data);
    return { ok: true, code: order.code, total: order.priceTotal, cashDue: order.cashDue };
  } catch (error) {
    console.error("[checkout] order failed:", error);
    if (error instanceof OrderError) {
      return { ok: false, error: error.userMessage, fieldErrors: error.field ? { [error.field]: error.userMessage } : undefined };
    }
    return { ok: false, error: ORDER_FAILED_MESSAGE };
  }
}
