-- Founder's change of 28 Nov 2026 for an existing database (new databases get it from seed.sql):
--   "Our most hyped items": "Egg and Vegetable Bowl" is renamed "Velvet Garden Delight (Chicken)", and each dish
--   shows a calorie option with its kcal and protein from menu v6 (Fish Katsu Bowl: option only, no matching menu dish yet).
-- Generated from scripts/build-seed.py (HYPED_NUTRITION). Only fills dishes that have no option yet, so dashboard edits are kept.
-- Safe to run twice.

update public.page_sections
set data = jsonb_set(data, '{items}', (
  select coalesce(jsonb_agg(
    case
      when i ? 'option' and i->>'option' <> 'none' then i
      else i || coalesce('{"Lemon Chicken Herb Bowl": {"option": "build", "kcal": 848, "protein": 57}, "Creamy Garlic Fettuccine with Sliced Chicken": {"option": "balance", "kcal": 695, "protein": 61}, "Charred Chicken Kebab Bowl": {"option": "cut", "kcal": 595, "protein": 45}, "Creamy Mint Paneer Bowl": {"option": "lean", "kcal": 453, "protein": 36}, "Fish Katsu Bowl": {"option": "balance"}, "Smoky Tofu Bowl with Rice and Beans": {"option": "build", "kcal": 846, "protein": 59}, "Velvet Garden Delight (Chicken)": {"option": "lean", "kcal": 452, "protein": 43}}'::jsonb -> (case when i->>'name' = 'Egg and Vegetable Bowl' then 'Velvet Garden Delight (Chicken)' else i->>'name' end), '{}'::jsonb)
    end
    || case when i->>'name' = 'Egg and Vegetable Bowl' then '{"name": "Velvet Garden Delight (Chicken)"}'::jsonb else '{}'::jsonb end
    order by ord), '[]'::jsonb)
  from jsonb_array_elements(data->'items') with ordinality as t(i, ord)
))
where type = 'hyped';
