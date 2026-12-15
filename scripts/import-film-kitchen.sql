-- Turns the home page kitchen-video story into the skiper29-style film frame (28 Nov 2026).
-- Only sets the new "layout" field; every other field and dashboard edit is kept. Safe to run twice.
update public.page_sections
set data = data || '{"layout": "film"}'::jsonb
where page_id = '168ebd50-7340-58c3-9b7f-348043d1bf00' and type = 'story' and data->>'media' = (select id::text from public.media where path = 'seed/kitchen-loop.mp4');
