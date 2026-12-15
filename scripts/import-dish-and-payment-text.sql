-- Founder's changes of 28 Nov 2026 for an existing database (new databases get them from seed.sql):
--   1. "Our most hyped items": "Crispy Fish Bowl with Sesame Drizzle" is renamed "Fish Katsu Bowl";
--      the Umami Chicken Vegetable Rice Bowl is removed (its photo stays in Dashboard → Media).
--   2. Home closing banner ("Try it for three days"): the Creamy Mint Paneer Bowl photo replaces the two chicken bowls.
--   3. Wording that said plans are prepaid now mentions cash on first delivery.
-- Each change only applies while the old text/photo is still there, so dashboard edits are kept. Safe to run twice.

-- 1. Hyped gallery
update public.page_sections
set data = jsonb_set(data, '{items}', (
  select coalesce(jsonb_agg(
    case when i->>'name' = 'Crispy Fish Bowl with Sesame Drizzle' then jsonb_set(i, '{name}', '"Fish Katsu Bowl"') else i end
    order by ord), '[]'::jsonb)
  from jsonb_array_elements(data->'items') with ordinality as t(i, ord)
  where i->>'name' is distinct from 'Umami Chicken Vegetable Rice Bowl'
))
where type = 'hyped';

-- 2. Closing banner photo (home page only)
update public.page_sections s
set data = jsonb_set(s.data, '{media}', to_jsonb((select id::text from public.media where path = 'seed/dish-creamy-mint-paneer-bowl.webp')))
from public.pages p
where p.id = s.page_id and p.slug = 'home' and s.type = 'cta'
  and s.data->>'media' = (select id::text from public.media where path = 'seed/bowls.jpg');

-- 3. Payment wording
update public.page_sections
set data = replace(replace(replace(replace(data::text,
  'Pay up front with bKash. When your plan ends, you decide whether to order again.',
  'Pay in full with bKash, or pay the first day and the rest in cash with your first meal. When your plan ends, you decide whether to order again.'),
  'No. Plans are prepaid for 3, 7 or 21 days and never renew on their own.',
  'No. Plans last 3, 7 or 21 days and never renew on their own.'),
  'Plans are prepaid with bKash. After you order, we check your payment and confirm your plan.',
  'Pay the whole plan with bKash, or pay the first day with bKash and the rest in cash to our delivery person with your first meal. After you order, we check your payment and confirm your plan.'),
  'Tk 760 a day for 21). Prepaid, delivery included, no auto-renewal.',
  'Tk 760 a day for 21). Delivery included, no auto-renewal.')::jsonb
where type in ('steps', 'faq', 'plans');

update public.pages
set seo_description = '3, 7 and 21-day lunch and dinner plans in four calorie options. Delivery included.'
where slug = 'plans' and seo_description = 'Prepaid 3, 7 and 21-day lunch and dinner plans in four calorie options. Delivery included.';
