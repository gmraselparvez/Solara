"""Builds apps/astro/src/data/foods-usda.json from the official USDA file.

Source: USDA FoodData Central, FNDDS 2021-2023 (October 2024)
https://fdc.nal.usda.gov/fdc-datasets/FoodData_Central_survey_food_json_2024-10-31.zip
Usage: python3 -I scripts/build-foods.py path/to/surveyDownload.json
Row: [name, kcal, protein, carbs, fat (all per 100 g), usual serving in g, food group]
"""
import json, re, sys, pathlib

foods = json.load(open(sys.argv[1]))["SurveyFoods"]
SKIP_CATEGORY = re.compile(r"baby|formula|human milk|liquor|wine|beer|not included|protein and nutritional", re.I)
SKIP_NAME = re.compile(r"\b(pork|ham|bacon|lard|wine|beer|rum|vodka|whiskey|infant|toddler|human milk|baby food)\b", re.I)
GROUPS = [
    ("fat", r"oil|butter|margarine|mayonnaise|dressing|nuts"),
    ("sweet", r"cake|cookie|candy|ice cream|dessert|doughnut|sugar|jam|pudding|gelatin|soft drink|fruit drink|sport|chocolate"),
    ("dairy", r"milk|cheese|yogurt|cream|smoothie"),
    ("legume", r"bean|legume|soy"),
    ("protein", r"meat|chicken|poultry|beef|fish|seafood|shellfish|egg|lamb|sausage|frankfurter|turkey|liver"),
    ("fruit", r"fruit|apple|banana|berries|mango|melon|grape|pear|peach|pineapple|juice"),
    ("veg", r"vegetable|potato|tomato|carrot|spinach|broccoli|cabbage|onion|lettuce|salad|corn$|string beans"),
]

def clean(name):
    name = re.sub(r",? (NFS|NS as to [^,;]+)", "", name).strip(" ,")
    m = re.match(r"^(Bread|Fish|Cookie|Cake|Cheese|Muffin|Pie|Soup), ([^,]+)(.*)$", name)
    if m:
        kind, which, rest = m.groups()
        name = which if which in ("puri", "naan", "paratha", "chapati or roti") else f"{which} {kind.lower()}"
        name += rest
    return name[0].upper() + name[1:]

rows, seen = [], set()
for f in foods:
    category = (f.get("wweiaFoodCategory") or {}).get("wweiaFoodCategoryDescription", "")
    if SKIP_CATEGORY.search(category) or SKIP_NAME.search(f["description"]):
        continue
    n = {x["nutrient"]["number"]: x.get("amount", 0) for x in f["foodNutrients"]}
    if "208" not in n or n["208"] > 900:
        continue
    name = clean(f["description"])
    if name.lower() in seen:
        continue
    seen.add(name.lower())
    portions = {p.get("portionDescription"): p["gramWeight"] for p in f.get("foodPortions", [])}
    serving = portions.get("Quantity not specified") or next(iter(portions.values()), 100)
    group = next((g for g, rx in GROUPS if re.search(rx, category, re.I)), "grain")
    num = lambda v: int(v) if v == int(v) else round(v, 1)
    rows.append([name, round(n["208"]), num(n.get("203", 0)), num(n.get("205", 0)), num(n.get("204", 0)), max(1, round(serving)), group])

out = pathlib.Path(__file__).parent.parent / "apps/astro/src/data/foods-usda.json"
out.write_text(json.dumps(rows, ensure_ascii=False, separators=(",", ":")))
print(len(rows), "foods,", out.stat().st_size // 1024, "KB")
