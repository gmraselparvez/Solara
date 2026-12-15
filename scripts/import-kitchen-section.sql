-- Adds the "How we cook" section to the home page (after How it works) and hides the older "Why SALORA" block.
begin;
insert into public.media (id, kind, path, alt, mime_type, width, height)
values ('5b34815d-17aa-549d-8fd6-be8fae7bb3de', 'image', 'seed/kitchen-bg.jpg', '', 'image/jpeg', 1600, 2000)
on conflict (id) do nothing;
update public.page_sections set position = position + 1 where page_id = '168ebd50-7340-58c3-9b7f-348043d1bf00' and position >= 2;
insert into public.page_sections (id, page_id, type, position, data)
values ('ddb31a49-a54e-5f10-9d30-3b49bb9df680', '168ebd50-7340-58c3-9b7f-348043d1bf00', 'kitchen', 2, '{"anchor": "kitchen", "heading": "How we cook", "subheading": "What goes into every SALORA meal", "band": "The SALORA kitchen", "items": [{"icon": "olive-oil", "title": "Cooked in olive oil", "body": "We cook every meal with olive oil."}, {"icon": "yogurt", "title": "Yogurt sauces, no cream", "body": "Creamy sauces made with yogurt, garlic and low-fat milk."}, {"icon": "monk-fruit", "title": "No sugar added in our kitchen", "body": "Our desserts and dressings are sweetened with monk fruit."}, {"icon": "whole-wheat", "title": "House-made whole wheat", "body": "Fettuccine, buns and bread bases made from whole wheat flour."}, {"icon": "weighed", "title": "Every portion weighed", "body": "Portioned by weight for your cutting or bulking plan."}, {"icon": "egg-mayo", "title": "Homemade egg mayo", "body": "Made from boiled egg, garlic and yogurt."}], "footerHeading": "Lunch & Dinner · Sunday to Friday", "footerText": "Cutting and bulking plans · Brown rice with every rice dish (basmati on request) · Paneer or tofu, your choice", "cta": {"label": "See this week''s menu · Order your plan", "href": "/plans"}, "note": "Before placing your order, please inform us of any food allergies", "background": "5b34815d-17aa-549d-8fd6-be8fae7bb3de"}'::jsonb)
on conflict (id) do nothing;
update public.page_sections set is_visible = false where page_id = '168ebd50-7340-58c3-9b7f-348043d1bf00' and type = 'features';
commit;
