-- Founder's change of 28 Nov 2026 for an existing database (new databases get it from seed.sql):
--   Home section "Packed so it travels well" shows the salad bowl, lidded bowl and dressing bottle photo
--   (SALORA HQ/01 Design/Website/SVG/SALORA Packaging.svg) instead of the old packaging photo.
--   The old photo stays in Dashboard → Media.
-- Upload the file first: pnpm db:seed-media (it uploads supabase/seed-media/packaging-bowls-and-bottle.webp).
-- Only replaces the photo while the old one is still there, so a dashboard edit is kept. Safe to run twice.

insert into public.media (id, kind, path, alt, mime_type, width, height) values
  ('4adc2568-001a-5343-a5bc-277c519942b0', 'image', 'seed/packaging-bowls-and-bottle.webp',
   'A SALORA chicken salad bowl, a lidded bowl with the SALORA sticker and a bottle of green dressing', 'image/webp', 1122, 1402)
on conflict (id) do nothing;

update public.page_sections s
set data = jsonb_set(s.data, '{media}', to_jsonb((select id::text from public.media where path = 'seed/packaging-bowls-and-bottle.webp')))
from public.pages p
where p.id = s.page_id and p.slug = 'home' and s.type = 'story'
  and s.data->>'heading' = 'Packed so it travels well'
  and s.data->>'media' = (select id::text from public.media where path = 'seed/packaging.jpg');
