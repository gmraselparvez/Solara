-- Switches on "Pay 1 day now, the rest in cash" at checkout (28 Nov 2026) on an existing database.
-- Run after the 20261128120000_cash_on_delivery migration. Safe to run twice.
-- The payment instructions are only reworded if they are still the original default text,
-- so anything typed in Dashboard → Settings → Orders is kept.
update public.site_settings
set data = jsonb_set(
  jsonb_set(data, '{orders,cashOnDelivery}', 'true'::jsonb),
  '{orders,paymentInstructions}',
  to_jsonb(case
    when data->'orders'->>'paymentInstructions' = 'Send the total with "Payment" as the reference, then enter the Transaction ID below. We confirm within 1 hour.'
      then 'Send the amount above with "Payment" as the reference, then enter the Transaction ID below. We confirm within 1 hour.'
    else coalesce(data->'orders'->>'paymentInstructions', '')
  end)
)
where id = 1;
