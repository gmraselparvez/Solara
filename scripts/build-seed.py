"""Generates supabase/seed.sql from SALORA's current content (prototype, menu v6, pricing).

Run from the repo root:  python scripts/build-seed.py
Local development data only.
"""
import json
import pathlib
import re
import uuid

ROOT = pathlib.Path(__file__).resolve().parent.parent
NS = uuid.UUID("5a10ca00-0000-4000-8000-000000000000")
# Public demo value every Supabase CLI local stack uses (not a secret); marks "this is a local DB".
LOCAL_DEMO_JWT_SECRET = "super-secret-jwt-token-with-at-least-32-characters-long"


def uid(key):
    return str(uuid.uuid5(NS, key))


def q(value):
    return "'" + str(value).replace("'", "''") + "'"


def j(obj):
    return q(json.dumps(obj, ensure_ascii=False)) + "::jsonb"


def slug(value):
    return re.sub(r"[^a-z0-9]+", "-", value.lower()).strip("-")


def link(label, href):
    return {"label": label, "href": href}


OPTIONS = [
    # Copy refresh (27 Nov 2026): Lean is a smaller portion, not a gentler deficit (the calculator
    # uses the same -20% for every "lose" goal), and each description now gives its day total.
    ("lean", "Lean", "Lose weight on smaller portions", "For smaller or less active people losing weight. Fits a day of about 1,400 kcal.", "lose", 450, 36, 1400, {3: 2520, 7: 5600, 21: 15960}),
    ("cut", "Cut", "Lose fat", "For bigger or more active people losing fat. Fits a day of about 1,850 kcal.", "lose", 600, 46, 1850, {3: 2850, 7: 6370, 21: 18270}),
    ("balance", "Balance", "Eat clean, stay steady", "For keeping your weight steady through busy workdays. Fits a day of about 2,150 kcal.", "maintain", 700, 54, 2150, {3: 3210, 7: 7140, 21: 20580}),
    ("build", "Build", "Build muscle", "For gym-goers gaining muscle. Fits a day of about 2,600 kcal.", "gain", 850, 65, 2600, {3: 3840, 7: 8540, 21: 24360}),
]
PLAN_LABELS = {3: "3-day starter", 7: "7-day", 21: "21-day"}
DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday"]

WEEK1 = [
    ("Sunday", "lunch", "Lemon Herb Chicken Bowl", "Grilled chicken, herbed brown rice, sautéed long beans, carrot, capsicum and potato, lemon-herb olive oil", [], {"lean": (456, 33), "cut": (599, 42), "balance": (705, 48), "build": (848, 57)}),
    ("Sunday", "dinner", "Smoky Garlic Prawns", "Smoky garlic prawns, crunchy coleslaw, garlic brown bread toast, egg mayo", ["Sh", "E", "D", "G"], {"lean": (446, 42), "cut": (599, 55), "balance": (704, 63), "build": (850, 74)}),
    ("Monday", "lunch", "Korean Paneer/Tofu & Soya Bowl", "Gochujang-glazed paneer or tofu with soya, roasted chickpeas, garden vegetables, soy-sesame drizzle", ["D", "S", "Se", "G"], {"lean": (453, 33), "cut": (603, 43), "balance": (699, 51), "build": (853, 62)}),
    ("Monday", "dinner", "Lemon Garlic Chicken", "Lemon-garlic chicken, herbed brown rice, sautéed vegetables, mushroom gravy", ["D"], {"lean": (454, 35), "cut": (597, 44), "balance": (705, 52), "build": (854, 63)}),
    ("Tuesday", "lunch", "Creamy Chicken Fettuccine", "House-made whole wheat fettuccine, chicken, mushroom and fresh coriander, skimmed milk garlic sauce", ["G", "D"], {"lean": (451, 41), "cut": (597, 53), "balance": (695, 61), "build": (849, 72)}),
    ("Tuesday", "dinner", "Smoky Paneer/Tofu Fajita Bowl", "Fajita-spiced paneer or tofu with egg white, kidney beans, brown rice, charred capsicum and onion, smoky tomato-paprika salsa", ["D", "S", "E"], {"lean": (469, 30), "cut": (607, 41), "balance": (702, 48), "build": (846, 59)}),
    ("Wednesday", "lunch", "Velvet Garden Delight – Chicken", "Chicken, chickpeas, kidney beans, mushroom and greens, creamy-minty yogurt", ["D"], {"lean": (452, 43), "cut": (595, 56), "balance": (695, 64), "build": (845, 77)}),
    ("Wednesday", "dinner", "Grilled Dory, Cumin Rice", "Grilled dory fillet, cumin rice, creamy sautéed mushroom, mint-coriander chutney", ["F", "D"], {"lean": (447, 38), "cut": (605, 48), "balance": (697, 54), "build": (852, 64)}),
    ("Thursday", "lunch", "Chicken Kabab Harvest Bowl", "Chargrilled chicken kabab, herbed brown rice, sautéed vegetables, mint yogurt", ["D"], {"lean": (453, 36), "cut": (595, 45), "balance": (703, 53), "build": (853, 64)}),
    ("Thursday", "dinner", "Mediterranean Paneer/Tofu Bowl", "Paneer or tofu with egg white, chickpeas, roasted mushroom, lemon-garlic olive oil", ["D", "S", "E"], {"lean": (450, 33), "cut": (597, 43), "balance": (699, 50), "build": (848, 61)}),
    ("Friday", "lunch", "Egg & Chicken Garden Bowl", "Egg and chicken, herbed brown rice, sweet corn, garden salad, egg mayo", ["E", "D"], {"lean": (446, 35), "cut": (596, 44), "balance": (697, 52), "build": (844, 63)}),
    ("Friday", "dinner", "Soya Keema Wrap", "Spiced soya keema in a whole wheat wrap, crunchy vegetables, soy-sesame slaw, Friday dessert", ["S", "Se", "G", "E", "D"], {"lean": (470, 32), "cut": (610, 42), "balance": (704, 49), "build": (845, 58)}),
]

# Delivery areas from 10 Dec 2026 (Brain launch.md). Route C (Uttara) is new.
AREAS = [(f"Uttara Sector {n}", "C") for n in (6, 7, 15, 16, 17)] + [("Mirpur 10", "A"), ("Mirpur 11", "A"), ("Mirpur 12", "A"), ("Mirpur DOHS", "A"), ("Gulshan 1", "B"), ("Gulshan 2", "B"), ("Banani", "B")]

HERO_IMG = uid("media:hero")
BOWLS_IMG = uid("media:bowls")
LOGO_IMG = uid("media:logo")
KITCHEN_BG = uid("media:kitchen-bg")
HERO_BOWLS = uid("media:hero-bowls")
PACKAGING = uid("media:packaging")
# Founder, 28 Nov 2026: "Packed so it travels well" shows the salad bowl, lidded bowl and
# dressing bottle (SALORA HQ/01 Design/Website/SVG/SALORA Packaging.svg, converted to WebP).
# The old packaging photo stays in Dashboard → Media.
PACKAGING_BOWLS = uid("media:packaging-bowls-and-bottle")
KITCHEN_VIDEO = uid("media:kitchen-loop")
KITCHEN_POSTER = uid("media:kitchen-loop-poster")
KITCHEN = json.loads((ROOT / "scripts" / "kitchen-section.json").read_text(encoding="utf-8"))

SETTINGS = json.loads((ROOT / "scripts" / "default-settings.json").read_text(encoding="utf-8"))
SETTINGS["brand"]["logo"] = LOGO_IMG

_HERO_DISH = WEEK1[0]
HERO_DISH_NAME = _HERO_DISH[2]
HERO_DISH_EYEBROW = f"{_HERO_DISH[0]} {_HERO_DISH[1]} · Cut option"
HERO_DISH_STATS = f"{_HERO_DISH[5]['cut'][0]} kcal · {_HERO_DISH[5]['cut'][1]} g protein"

# "Our most hyped items" (28 Nov 2026): the founder's 8 dish photos from
# SALORA HQ/01 Design/Website/SVG, converted to WebP. Names are the founder's own.
HYPED_DISHES = [
    ("lemon-chicken-herb-bowl", "Lemon Chicken Herb Bowl", "Grilled chicken slices with a sesame sauce, cucumber, roasted potato, carrot and yellow rice in a SALORA bowl"),
    ("creamy-garlic-fettuccine-with-sliced-chicken", "Creamy Garlic Fettuccine with Sliced Chicken", "Sliced grilled chicken on fettuccine in a creamy garlic sauce in a SALORA bowl"),
    ("charred-chicken-kebab-bowl-with-rice", "Charred Chicken Kebab Bowl", "Charred chicken kebabs, rice, green herb sauce, roasted peppers and lime in a SALORA bowl"),
    ("creamy-mint-paneer-bowl", "Creamy Mint Paneer Bowl", "Golden paneer cubes on a creamy mint sauce with cucumber, tomato and pomegranate in a SALORA bowl"),
    # Founder, 28 Nov 2026: this photo is the Fish Katsu Bowl; the Umami Chicken Vegetable Rice Bowl is left out.
    ("crispy-fish-bowl-with-sesame-drizzle", "Fish Katsu Bowl", "Crumbed fish fillets with a sesame drizzle on rice with a green chilli in a SALORA bowl"),
    ("smoky-tofu-bowl-with-rice-and-beans", "Smoky Tofu Bowl with Rice and Beans", "Smoky tofu, kidney beans, rice, green capsicum and a boiled egg in a SALORA bowl"),
    # Founder, 28 Nov 2026: this photo is the Velvet Garden Delight (Chicken) (file renamed in the SVG folder).
    ("bowl-with-egg-and-vegetables", "Velvet Garden Delight (Chicken)", "Boiled egg, roasted potato, sweet corn, kidney beans and capsicum with a sesame drizzle in a SALORA bowl"),
]
# Founder, 28 Nov 2026: each gallery dish shows one calorie option with its kcal and protein.
# Numbers are looked up from the approved menu v6 dish named here (never typed by hand).
# None = the gallery dish has no matching menu v6 dish yet, so only the option is shown.
HYPED_NUTRITION = {
    "Lemon Chicken Herb Bowl": ("build", "Lemon Herb Chicken Bowl"),
    "Creamy Garlic Fettuccine with Sliced Chicken": ("balance", "Creamy Chicken Fettuccine"),
    "Charred Chicken Kebab Bowl": ("cut", "Chicken Kabab Harvest Bowl"),
    "Creamy Mint Paneer Bowl": ("lean", "Velvet Garden Delight – Paneer/Tofu"),
    "Fish Katsu Bowl": ("balance", None),  # no crumbed fish dish on menu v6: waiting for the founder
    "Smoky Tofu Bowl with Rice and Beans": ("build", "Smoky Paneer/Tofu Fajita Bowl"),
    "Velvet Garden Delight (Chicken)": ("lean", "Velvet Garden Delight – Chicken"),
}
# Dish photos kept in Dashboard → Media but not shown in the gallery.
LIBRARY_ONLY_DISHES = [
    ("umami-chicken-vegetable-rice-bowl", "Glazed chicken, red rice, yellow capsicum, mushroom and cucumber sticks in a SALORA bowl"),
]
def _menu_nutrition():
    menu = {d[2]: {k: tuple(v) for k, v in d[5].items()} for d in WEEK1}
    for d in json.loads((ROOT / "scripts" / "menu-v6.json").read_text(encoding="utf-8")):
        menu.setdefault(d["name"], {k: tuple(v) for k, v in d["nutrition"].items()})
    return menu


def _hyped_item(key, name):
    option, menu_dish = HYPED_NUTRITION[name]
    item = {"media": uid("media:dish-" + key), "name": name, "note": "", "option": option}
    if menu_dish:
        kcal, protein = _menu_nutrition()[menu_dish][option]  # KeyError = menu dish renamed: fix HYPED_NUTRITION
        item.update(kcal=kcal, protein=protein)
    return item


HYPED_SECTION = {
    "anchor": "hyped", "heading": "Our most hyped items", "body": "", "tone": "brand",
    "items": [_hyped_item(key, name) for key, name, _ in HYPED_DISHES],
}

MEDIA_ROWS = ", ".join([
    f"({q(HERO_BOWLS)}, 'image', 'seed/hero-bowls.jpg', 'SALORA bowls with chicken, brown rice and fresh vegetables', 'image/jpeg', 1200, 1500)",
    f"({q(PACKAGING)}, 'image', 'seed/packaging.jpg', 'SALORA meals packed for delivery', 'image/jpeg', 1200, 1500)",
    f"({q(PACKAGING_BOWLS)}, 'image', 'seed/packaging-bowls-and-bottle.webp', 'A SALORA chicken salad bowl, a lidded bowl with the SALORA sticker and a bottle of green dressing', 'image/webp', 1122, 1402)",
    f"({q(KITCHEN_VIDEO)}, 'video', 'seed/kitchen-loop.mp4', 'Vegetables being chopped in the SALORA kitchen', 'video/mp4', 720, 900)",
    f"({q(KITCHEN_POSTER)}, 'image', 'seed/kitchen-loop-poster.jpg', 'Chopped vegetables on a board in the SALORA kitchen', 'image/jpeg', 720, 900)",
] + [
    f"({q(uid('media:dish-' + key))}, 'image', {q('seed/dish-' + key + '.webp')}, {q(alt)}, 'image/webp', 1122, 1402)"
    for key, alt in [(k, a) for k, _, a in HYPED_DISHES] + LIBRARY_ONLY_DISHES
])

PAGES = {
    "home": {
        "title": "Elevate Your Taste",
        "seo_title": "SALORA · Healthy lunch and dinner plans in Dhaka",
        "seo_description": "Chef-made lunch and dinner, weighed to your goal and delivered Sunday to Friday in Uttara, Mirpur, Gulshan and Banani. Four calorie options from Tk 760 a day.",
        # Order and tones follow the redesign research: product first, proof and
        # reassurance early, the menu before the price, objections answered last.
        "sections": [
            ("hero", {
                "kicker": "Elevate Your Taste",
                "heading": "Healthy lunch and dinner, weighed for your goal",
                # Copy refresh (27 Nov 2026): the body names real dishes so the taste side of
                # "Elevate Your Taste" shows up next to the weighing, instead of repeating the heading.
                "body": "Crispy chicken tenders, creamy whole wheat fettuccine and a dessert every Friday, with every portion weighed to your goal. Delivered Sunday to Friday in Uttara, Mirpur, Gulshan and Banani.",
                "primaryCta": link("Find my option in 1 minute", "/calculator"),
                "secondaryCta": link("See the menu", "/#menu"),
                # No reassurance lines here: the highlights band right below says the same (unslop, 27 Nov 2026).
                "proofs": [],
                # "Crunch in every bite" Crispy Chicken Tenders card (Lean numbers come from the menu); the photo stays as the fallback.
                "visual": "tenders",
                "media": HERO_BOWLS,
                "card": {"eyebrow": HERO_DISH_EYEBROW, "title": HERO_DISH_NAME, "stats": HERO_DISH_STATS},
                "badge": {"label": "From", "value": "Tk 760/day"},
                "note": "",
                "tone": "cream",
            }, "hero"),
            ("highlights", {
                "tone": "muted",
                "items": [
                    {"icon": "utensils", "title": "Lunch + dinner", "body": "Sunday to Friday, two delivery windows a day."},
                    {"icon": "flame", "title": "4 calorie options", "body": "450 to 850 kcal a meal: Lean, Cut, Balance or Build."},
                    {"icon": "scale", "title": "Every portion weighed", "body": "Calories and protein shown for every meal."},
                    {"icon": "pause", "title": "Pause any day", "body": "Before 8 pm the evening before, up to 6 times a plan. That day is added to the end."},
                ],
            }, "highlights"),
            ("hyped", HYPED_SECTION, "hyped"),
            ("steps", {
                "anchor": "how", "kicker": "", "heading": "How it works", "body": "", "tone": "default",
                "items": [
                    {"icon": "calculator", "title": "Answer 6 questions", "body": "Sex, age, height, weight, activity and goal. The SALORA Calorie Calculator works out your daily needs."},
                    {"icon": "flame", "title": "Get your option", "body": "Lean, Cut, Balance or Build. Our two meals cover about 65% of your day."},
                    {"icon": "calendar", "title": "Pick 3, 7 or 21 days", "body": "Pay in full with bKash, or pay the first day and the rest in cash with your first meal. When your plan ends, you decide whether to order again."},
                    {"icon": "scale", "title": "Eat, weigh in, adjust", "body": "Weigh yourself once a week and tell us. If the scale isn't moving the way you want, we'll suggest a different option."},
                ],
            }, "steps"),
            ("kitchen", KITCHEN, "kitchen"),
            ("options", {
                "anchor": "options", "kicker": "Four options, one menu", "heading": "Same dish. Your portion",
                "body": "Everyone eats the same chef-made dish each day. We weigh the rice, pasta or potato and the protein to the option that fits you.",
                "media": uid("media:dish-charred-chicken-kebab-bowl-with-rice"),
                "priceNote": "a day on the 21-day plan", "tone": "default",
            }, "options"),
            ("menu", {
                "anchor": "menu", "kicker": "Week 1 of our 3-week menu", "heading": "What you'll eat",
                "body": "36 dishes over three weeks, then the menu starts again. Calories and protein shown for the option you pick. Brown rice as standard, basmati on request. Dessert every Friday, counted inside dinner.",
                "week": 1, "layout": "carousel",
                "footnote": "Allergens: D dairy · E egg · F fish · G gluten · S soy · Se sesame · Sh shellfish. Menu may vary slightly. Before placing your order, please tell us about any food allergies.",
                "tone": "muted",
            }, "menu"),
            ("story", {
                "anchor": "kitchen", "kicker": "Inside the kitchen", "heading": "We cook once, then weigh your portion",
                "body": "Each day's lunch and dinner are cooked once, then weighed out box by box to Lean, Cut, Balance or Build.",
                "media": KITCHEN_VIDEO, "poster": KITCHEN_POSTER, "mediaPosition": "left",
                # skiper29-style film frame (28 Nov 2026): the clip grows as you scroll and waits for Play.
                "layout": "film",
                # Copy refresh (27 Nov 2026): the old bullets repeated the options and menu sections.
                # These are menu v6 structural rules, checked against scripts/menu-v6.json.
                "bullets": [
                    {"icon": "chef-hat", "text": "Lunch and dinner never use the same protein on the same day."},
                    {"icon": "utensils", "text": "One prawn dish and one dory fish dish every week."},
                    {"icon": "flame", "text": "Paneer and tofu dishes are blended with egg white or soya, so on Cut they still reach 40 g of protein or more."},
                ],
                "cta": link("See the menu", "/#menu"),
                "tone": "default",
            }, "story-kitchen"),
            ("compare", {
                "anchor": "compare", "kicker": "Why SALORA", "heading": "Why not just cook, or order in?",
                "body": "",
                "brandColumn": "SALORA", "columnA": "Cooking yourself", "columnB": "Food apps",
                "rows": [
                    {"label": "Calories and protein on every meal", "brand": "yes", "a": "no", "b": "no"},
                    {"label": "Portion matched to your goal", "brand": "yes", "a": "If you weigh it", "b": "no"},
                    {"label": "Shopping, cooking and washing up done for you", "brand": "yes", "a": "no", "b": "yes"},
                    {"label": "Cooked in olive oil, no sugar added in our kitchen", "brand": "yes", "a": "Up to you", "b": "Varies"},
                    {"label": "Lunch and dinner planned for you", "brand": "yes", "a": "no", "b": "no"},
                ],
                "footnote": "A general comparison, not a claim about any specific restaurant or app.",
                "tone": "cream",
            }, "compare"),
            ("story", {
                "anchor": "delivery", "kicker": "Delivered", "heading": "Packed so it travels well",
                "body": "Lunch and dinner come in separate deliveries, each labelled with your option.",
                "media": PACKAGING_BOWLS, "poster": None, "mediaPosition": "right", "layout": "side",
                "bullets": [
                    # Box labels show dish, option, name, date and allergens (recipe book p.4); only bottles carry kcal/protein.
                    {"icon": "package", "text": "Every dressing bottle carries its own calories and protein."},
                    {"icon": "droplet", "text": "Dressings travel in a sealed bottle. Tenders, buns and toast are packed apart to stay crisp."},
                    {"icon": "truck", "text": "Lunch at lunch time, dinner at dinner time. Delivery included."},
                    {"icon": "map-pin", "text": "Uttara, Mirpur, Gulshan and Banani to start."},
                ],
                "cta": link("See plans & prices", "/plans"),
                "tone": "default",
            }, "story-delivery"),
            ("testimonials", {
                "anchor": "reviews", "kicker": "Members", "heading": "What members say", "items": [], "tone": "muted",
            }, "testimonials"),
            ("faq", {
                "anchor": "faq", "kicker": "", "heading": "Questions", "tone": "muted",
                "items": [
                    {"question": "Do I have to sign up for long?", "answer": "No. Plans last 3, 7 or 21 days and never renew on their own. Start with the 3-day starter if you want to try first."},
                    {"question": "Is breakfast included?", "answer": "No. SALORA delivers lunch and dinner. Your option covers about 65% of your day, and we send a simple breakfast guide so the whole day fits."},
                    {"question": "Where do you deliver?", "answer": "To start: Uttara Sectors 6, 7, 15, 16 and 17; Mirpur 10, 11, 12 and Mirpur DOHS; Gulshan 1 and 2; and Banani. Lunch and dinner come in two separate deliveries, and delivery is included in the price."},
                    {"question": "Can I pause?", "answer": "Yes. Pause a day before 8 pm the evening before (up to 6 times a plan), and that day is added to the end of your plan."},
                    {"question": "Is the calculator medical advice?", "answer": "No. It gives an estimate using the Mifflin-St Jeor equation. If you are pregnant, breastfeeding, under 18 or have a medical condition, please check with your doctor before you start."},
                    {"question": "How do I pay?", "answer": "Pay the whole plan with bKash, or pay the first day with bKash and the rest in cash to our delivery person with your first meal. After you order, we check your payment and confirm your plan."},
                    {"question": "What happens after I order?", "answer": "We confirm your payment and your start date, and we check any allergies with you before your first delivery."},
                    {"question": "Paneer or tofu?", "answer": "Every Paneer/Tofu dish can be made with either. Choose when you order."},
                ],
            }, "faq"),
            ("cta", {
                # The 6 Dec start no longer fits (pre-sale moved to 5 Dec, first delivery day not set yet).
                "kicker": "Pre-sale opens Saturday 5 December", "heading": "Try it for three days",
                "body": "Start with 3 days from Tk 2,520 (Lean), delivery included. No auto-renewal.",
                "button": link("Find my option", "/calculator"), "secondaryButton": link("See plans", "/plans"),
                # Founder, 28 Nov 2026: the Creamy Mint Paneer Bowl photo instead of the two chicken bowls.
                "media": uid("media:dish-creamy-mint-paneer-bowl"), "tone": "brand",
            }, "cta"),
        ],
    },
    "calculator": {
        "title": "Calorie calculator",
        "seo_title": "Calorie calculator: find your meal option",
        "seo_description": "Answer six questions and the SALORA Calorie Calculator picks the meal option that fits your body and your goal.",
        "sections": [
            ("calculator", {
                "kicker": "SALORA Calorie Calculator", "heading": "Find your option",
                "body": "Answer six questions. We estimate what you burn in a day and pick the option that fits your goal.",
                "resultHeading": "Your option", "ctaLabel": "Choose a plan for",
                "explainer": "1. Resting burn (Mifflin-St Jeor): men 10 × weight + 6.25 × height − 5 × age + 5; women the same − 161.\n2. × activity level = calories you burn in a day.\n3. Goal: lose −20%, stay steady 0, build +10%.\n4. Safety floor: never below 1,200 kcal (women) or 1,500 kcal (men).\n5. SALORA's two meals cover 65% of that day, so each meal ≈ day × 0.65 ÷ 2. We pick the nearest option.\nThis is an estimate, not medical advice. Your weekly weigh-in tells us more than any formula.",
                "referralMessage": "The calculator is for healthy adults aged 18-64. For pregnancy, breastfeeding, medical conditions or under-18s please ask your doctor for a daily calorie target, then message us and we'll match it to an option.",
                "tone": "default",
            }),
        ],
    },
    "plans": {
        "title": "Plans & prices",
        "seo_title": "Plans & prices",
        "seo_description": "3, 7 and 21-day lunch and dinner plans in four calorie options. Delivery included.",
        "sections": [
            ("plans", {
                "anchor": "plans", "kicker": "Plans", "heading": "Choose your plan",
                "body": "Pick your option, then 3, 7 or 21 days. The longer the plan, the less each day costs (Lean: Tk 840 a day for 3 days, Tk 760 a day for 21). Delivery included, no auto-renewal.",
                "footnote": "Basmati instead of brown rice: + Tk 30 a day. Prices are per person.", "tone": "default",
            }),
            ("cta", {
                "heading": "Not sure which option fits you?", "body": "Answer six questions and we'll pick it for you.",
                "button": link("Find my option", "/calculator"), "media": None, "tone": "brand",
            }),
        ],
    },
}


def build():
    out = ["-- Generated by scripts/build-seed.py. Local development data only.", "begin;"]
    out.append(
        "insert into public.media (id, kind, path, alt, mime_type, width, height) values "
        f"({q(HERO_IMG)}, 'image', 'seed/hero.jpg', 'Four SALORA bowls with chicken, chickpeas, egg and greens', 'image/jpeg', 1280, 720), "
        f"({q(BOWLS_IMG)}, 'image', 'seed/bowls.jpg', 'Two SALORA chicken bowls with brown rice and cucumber', 'image/jpeg', 804, 1429), "
        f"({q(LOGO_IMG)}, 'image', 'seed/logo.png', 'SALORA', 'image/png', 1408, 472), "
        f"({q(KITCHEN_BG)}, 'image', 'seed/kitchen-bg.jpg', '', 'image/jpeg', 1600, 2000), "
        + MEDIA_ROWS + ";"
    )
    out.append(f"insert into public.site_settings (id, data) values (1, {j(SETTINGS)});")
    for page_slug, page in PAGES.items():
        pid = uid("page:" + page_slug)
        out.append(
            "insert into public.pages (id, slug, title, seo_title, seo_description, is_published) values "
            f"({q(pid)}, {q(page_slug)}, {q(page['title'])}, {q(page['seo_title'])}, {q(page['seo_description'])}, true);"
        )
        for pos, entry in enumerate(page["sections"]):
            stype, data = entry[0], entry[1]
            key = entry[2] if len(entry) > 2 else stype
            visible = "false" if stype == "features" else "true"
            sid = uid(f"section:{page_slug}:{key}")
            out.append(f"insert into public.page_sections (id, page_id, type, position, is_visible, data) values ({q(sid)}, {q(pid)}, {q(stype)}, {pos}, {visible}, {j(data)});")
    for pos, (key, name, tagline, desc, goal, kcal, protein, daily, prices) in enumerate(OPTIONS):
        oid = uid("option:" + key)
        out.append(
            "insert into public.calorie_options (id, slug, name, tagline, description, goal, kcal_per_meal, protein_g, daily_need_kcal, position) values "
            f"({q(oid)}, {q(key)}, {q(name)}, {q(tagline)}, {q(desc)}, {q(goal)}, {kcal}, {protein}, {daily}, {pos});"
        )
        for days, total in prices.items():
            featured = "true" if days == 21 else "false"
            out.append(
                "insert into public.plan_prices (option_id, days, label, price_total, is_featured) values "
                f"({q(oid)}, {days}, {q(PLAN_LABELS[days])}, {total}, {featured});"
            )
    for day, meal, name, desc, allergens, nutrition in WEEK1:
        did = uid("dish:" + name)
        out.append(
            "insert into public.dishes (id, slug, name, description, allergens) values "
            f"({q(did)}, {q(slug(name))}, {q(name)}, {q(desc)}, {q('{' + ','.join(allergens) + '}')});"
        )
        for option_key, (kcal, protein) in nutrition.items():
            out.append(
                "insert into public.dish_nutrition (dish_id, option_id, kcal, protein_g) values "
                f"({q(did)}, {q(uid('option:' + option_key))}, {kcal}, {protein});"
            )
        out.append(f"insert into public.menu_slots (week, weekday, meal, dish_id) values (1, {DAYS.index(day)}, {q(meal)}, {q(did)});")
    out.extend(later_weeks_sql())
    for pos, (name, route) in enumerate(AREAS):
        out.append(f"insert into public.delivery_areas (name, route, position) values ({q(name)}, {q(route)}, {pos});")

    # Local development owner account. Never use these credentials in production.
    # Guard: the block only runs on a Supabase CLI local stack, whose JWT secret is the well-known
    # demo value. A hosted project has a different secret (or none visible), so the account is skipped.
    owner = uid("user:owner")
    demo = []
    demo.append(
        "insert into auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at, confirmation_token, email_change, email_change_token_new, recovery_token) values "
        f"('00000000-0000-0000-0000-000000000000', {q(owner)}, 'authenticated', 'authenticated', 'owner@salora.local', "
        "extensions.crypt('salora-dev-password', extensions.gen_salt('bf')), now(), "
        "'{\"provider\":\"email\",\"providers\":[\"email\"]}', '{\"full_name\":\"SALORA Owner\"}', now(), now(), '', '', '', '');"
    )
    demo.append(
        "insert into auth.identities (id, user_id, provider_id, identity_data, provider, last_sign_in_at, created_at, updated_at) values "
        f"(gen_random_uuid(), {q(owner)}, {q(owner)}, jsonb_build_object('sub', {q(owner)}, 'email', 'owner@salora.local', 'email_verified', true), 'email', now(), now(), now());"
    )
    demo.append(f"update public.profiles set role = 'owner', full_name = 'SALORA Owner' where id = {q(owner)};")
    out.append(
        "do $local_demo$ begin\n"
        f"if current_setting('app.settings.jwt_secret', true) = {q(LOCAL_DEMO_JWT_SECRET)} then\n"
        + "\n".join(demo)
        + "\nelse raise notice 'Not a local Supabase stack: demo owner account skipped';\nend if;\nend $local_demo$;"
    )
    out.append("commit;")
    (ROOT / "supabase" / "seed.sql").write_text("\n".join(out) + "\n", encoding="utf-8")
    write_home_redesign()
    print("seed.sql written:", len(out), "statements")


def write_home_redesign():
    """scripts/import-home-redesign.sql: adds the new media rows and replaces the
    home page sections in an existing database (keeps everything else)."""
    pid = uid("page:home")
    out = ["-- Generated by scripts/build-seed.py. Applies the redesigned home page.", "begin;"]
    out.append("insert into public.media (id, kind, path, alt, mime_type, width, height) values " + MEDIA_ROWS + " on conflict (id) do nothing;")
    out.append(f"delete from public.page_sections where page_id = {q(pid)};")
    for pos, entry in enumerate(PAGES["home"]["sections"]):
        stype, data = entry[0], entry[1]
        key = entry[2] if len(entry) > 2 else stype
        out.append(f"insert into public.page_sections (id, page_id, type, position, is_visible, data) values ({q(uid('section:home:' + key))}, {q(pid)}, {q(stype)}, {pos}, true, {j(data)});")
    out.append("commit;")
    (ROOT / "scripts" / "import-home-redesign.sql").write_text("\n".join(out) + "\n", encoding="utf-8")
    print("import-home-redesign.sql written")


def later_weeks_sql():
    """Weeks 2-3 of menu v6 (scripts/menu-v6.json, exported from the recipe book data).
    Idempotent: dishes are matched by slug, so re-running never duplicates rows."""
    menu = json.loads((ROOT / "scripts" / "menu-v6.json").read_text(encoding="utf-8"))
    sql = []
    for d in (x for x in menu if x["week"] > 1):
        s = slug(d["name"])
        dish = f"(select id from public.dishes where slug = {q(s)})"
        sql.append(
            "insert into public.dishes (slug, name, description, allergens) values "
            f"({q(s)}, {q(d['name'])}, {q(d['desc'])}, {q('{' + ','.join(d['allergens']) + '}')}) on conflict (slug) do nothing;"
        )
        for option_key, (kcal, protein) in d["nutrition"].items():
            sql.append(
                "insert into public.dish_nutrition (dish_id, option_id, kcal, protein_g) "
                f"select {dish}, id, {kcal}, {protein} from public.calorie_options where slug = {q(option_key)} "
                "on conflict (dish_id, option_id) do nothing;"
            )
        sql.append(
            "insert into public.menu_slots (week, weekday, meal, dish_id) "
            f"values ({d['week']}, {DAYS.index(d['day'])}, {q(d['meal'])}, {dish}) on conflict (week, weekday, meal) do nothing;"
        )
    return sql


if __name__ == "__main__":
    build()
    # One-off import of weeks 2-3 into an already-seeded database.
    (ROOT / "scripts" / "import-menu-weeks-2-3.sql").write_text(
        "-- Generated by scripts/build-seed.py\nbegin;\n" + "\n".join(later_weeks_sql()) + "\ncommit;\n", encoding="utf-8"
    )
