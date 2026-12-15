# SALORA website and dashboard

This folder holds the code for SALORA's online presence. It was built with Claude Code between 16 and 21 Nov 2026.

| Part | Folder | What it is |
|---|---|---|
| Public website | `apps/web` | What customers see: home page, menu, plans, calorie calculator, checkout, "My SALORA" account |
| Owner dashboard | `apps/admin` | Where you edit the website content, confirm orders, and run the kitchen view (portions, allergies, deliveries) |
| Shared pieces | `packages/` | Brand colours and components, the calculator maths, the database connection |
| Database | `supabase/` | The structure of the data (dishes, plans, orders, subscriptions) and the starting data |
| Menu data | `scripts/menu-v6.json` | All 36 menu v6 dishes with calories and protein per option |

**Status:** runs only on this PC for now (not online yet). Not built yet: phone/SMS sign-in, online card payment (SSLCommerz), WhatsApp notifications, going live.

**History:** this folder uses git, which saves a snapshot every time a change is made. Plain-English guide: `OneDrive\Documents\SALORA HQ\GUIDE - Git, GitHub and Notion.md`.

**Never commit** the `.env.local` files (they hold passwords and are excluded on purpose).

For Claude / developers: see `AGENTS.md` in each app. The business facts live in `OneDrive\Documents\SALORA HQ\00 Brain\website-tech.md`.
