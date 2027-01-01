import type { CalculatorConfig } from "@salora/core/calculator";
import rawMenu from "./menu-v6.json";

export type OptionSlug = "lean" | "cut" | "balance" | "build";

export interface PlanPrice {
  days: number;
  label: string;
  total: number;
  perDay: number;
  perMeal: number;
  isFeatured: boolean;
}

export interface CalorieOption {
  slug: OptionSlug;
  name: string;
  tagline: string;
  description: string;
  goal: "lose" | "maintain" | "gain";
  kcalPerMeal: number;
  proteinG: number;
  dailyNeedKcal: number;
  prices: PlanPrice[];
}

export interface HypedDish {
  name: string;
  image: string;
  alt: string;
  option: OptionSlug;
  optionLabel: string;
  kcal?: number;
  protein?: number;
}

export interface MenuDish {
  week: number;
  day: string;
  meal: "lunch" | "dinner";
  name: string;
  desc: string;
  allergens: string[];
  nutrition: Record<OptionSlug, [number, number]>;
}

export const SITE = {
  name: "SALORA",
  tagline: "Elevate Your Taste",
  titleTemplate: "%s · SALORA",
  description:
    "Chef-made lunch and dinner portioned to your calorie needs. Lean, Cut, Balance and Build meal plans delivered Sunday to Friday in Dhaka.",
  area: "Uttara, Mirpur, Gulshan and Banani, Dhaka",
  instagram: "https://www.instagram.com/eat_salora",
  /** Opens a direct message to SALORA (app or browser) */
  instagramInbox: "https://ig.me/m/eat_salora",
  footerAbout:
    "Chef-made lunch and dinner, weighed to your body and your goal. Sunday to Friday, Saturday off.",
  notices: [
    "Menu may vary slightly.",
    "Before placing your order, please inform us of any food allergies.",
    "Calories and protein are estimates from our recipes, not lab tests.",
  ],
  copyright: "© SALORA",
  basmatiPerDay: 30,
  maxPauses: 6,
  pauseCutoffHour: 20,
} as const;

function buildPrices(items: Array<{ days: number; label: string; total: number; isFeatured?: boolean }>): PlanPrice[] {
  return items.map((item) => {
    const perDay = Math.round(item.total / item.days);
    return {
      days: item.days,
      label: item.label,
      total: item.total,
      perDay,
      perMeal: Math.round(perDay / 2),
      isFeatured: Boolean(item.isFeatured),
    };
  });
}

export const CALORIE_OPTIONS: CalorieOption[] = [
  {
    slug: "lean",
    name: "Lean",
    tagline: "Lose weight on smaller portions",
    description: "For smaller or less active people losing weight. Fits a day of about 1,400 kcal.",
    goal: "lose",
    kcalPerMeal: 450,
    proteinG: 36,
    dailyNeedKcal: 1400,
    prices: buildPrices([
      { days: 3, label: "3-day starter", total: 2520 },
      { days: 7, label: "7-day", total: 5600 },
      { days: 21, label: "21-day", total: 15960, isFeatured: true },
    ]),
  },
  {
    slug: "cut",
    name: "Cut",
    tagline: "Lose fat",
    description: "For bigger or more active people losing fat. Fits a day of about 1,850 kcal.",
    goal: "lose",
    kcalPerMeal: 600,
    proteinG: 46,
    dailyNeedKcal: 1850,
    prices: buildPrices([
      { days: 3, label: "3-day starter", total: 2850 },
      { days: 7, label: "7-day", total: 6370 },
      { days: 21, label: "21-day", total: 18270, isFeatured: true },
    ]),
  },
  {
    slug: "balance",
    name: "Balance",
    tagline: "Eat clean, stay steady",
    description: "For keeping your weight steady through busy workdays. Fits a day of about 2,150 kcal.",
    goal: "maintain",
    kcalPerMeal: 700,
    proteinG: 54,
    dailyNeedKcal: 2150,
    prices: buildPrices([
      { days: 3, label: "3-day starter", total: 3210 },
      { days: 7, label: "7-day", total: 7140 },
      { days: 21, label: "21-day", total: 20580, isFeatured: true },
    ]),
  },
  {
    slug: "build",
    name: "Build",
    tagline: "Build muscle",
    description: "For gym-goers gaining muscle. Fits a day of about 2,600 kcal.",
    goal: "gain",
    kcalPerMeal: 850,
    proteinG: 65,
    dailyNeedKcal: 2600,
    prices: buildPrices([
      { days: 3, label: "3-day starter", total: 3840 },
      { days: 7, label: "7-day", total: 8540 },
      { days: 21, label: "21-day", total: 24360, isFeatured: true },
    ]),
  },
];

export const HIGHLIGHTS = [
  {
    icon: "utensils",
    title: "Lunch + dinner",
    body: "Sunday to Friday, two fresh delivery windows a day.",
  },
  {
    icon: "flame",
    title: "4 calorie options",
    body: "450 to 850 kcal per meal, matched to your body and goal.",
  },
  {
    icon: "calendar",
    title: "Pause any day",
    body: "Pause up to 6 days by 8 pm the night before — never lose a meal.",
  },
  {
    icon: "truck",
    title: "Delivery included",
    body: "Uttara, Mirpur, Gulshan & Banani — zero hidden delivery fee.",
  },
] as const;

export const STEPS = [
  {
    step: "01",
    title: "Answer 6 quick questions",
    body: "Sex, age, height, weight, activity and goal. Our Mifflin-St Jeor calculator matches you to Lean, Cut, Balance or Build.",
  },
  {
    step: "02",
    title: "Pick 3, 7 or 21 days",
    body: "Start with a 3-day trial or save per day with 7 or 21 days. No auto-renewal, no lock-in.",
  },
  {
    step: "03",
    title: "Receive fresh lunch & dinner",
    body: "Cooked fresh each morning and evening, labelled with your calories, protein, and sealed dressings.",
  },
] as const;

export const HYPED_DISHES: HypedDish[] = [
  {
    name: "Lemon Chicken Herb Bowl",
    image: "/media/dish-lemon-chicken-herb-bowl.webp",
    alt: "Grilled chicken slices with a sesame sauce, cucumber, roasted potato, carrot and yellow rice in a SALORA bowl",
    option: "build",
    optionLabel: "Build",
    kcal: 848,
    protein: 57,
  },
  {
    name: "Creamy Garlic Fettuccine with Sliced Chicken",
    image: "/media/dish-creamy-garlic-fettuccine-with-sliced-chicken.webp",
    alt: "Sliced grilled chicken on whole wheat fettuccine in a creamy garlic sauce in a SALORA bowl",
    option: "balance",
    optionLabel: "Balance",
    kcal: 695,
    protein: 61,
  },
  {
    name: "Charred Chicken Kebab Bowl",
    image: "/media/dish-charred-chicken-kebab-bowl-with-rice.webp",
    alt: "Charred chicken kebabs, rice, green herb sauce, roasted peppers and lime in a SALORA bowl",
    option: "cut",
    optionLabel: "Cut",
    kcal: 595,
    protein: 45,
  },
  {
    name: "Creamy Mint Paneer Bowl",
    image: "/media/dish-creamy-mint-paneer-bowl.webp",
    alt: "Golden paneer cubes on a creamy mint sauce with cucumber, tomato and pomegranate in a SALORA bowl",
    option: "lean",
    optionLabel: "Lean",
    kcal: 453,
    protein: 36,
  },
  {
    name: "Fish Katsu Bowl",
    image: "/media/dish-crispy-fish-bowl-with-sesame-drizzle.webp",
    alt: "Crumbed fish fillets with a sesame drizzle on rice with a green chilli in a SALORA bowl",
    option: "balance",
    optionLabel: "Balance",
  },
  {
    name: "Smoky Tofu Bowl with Rice and Beans",
    image: "/media/dish-smoky-tofu-bowl-with-rice-and-beans.webp",
    alt: "Smoky tofu, kidney beans, rice, green capsicum and a boiled egg in a SALORA bowl",
    option: "build",
    optionLabel: "Build",
    kcal: 846,
    protein: 59,
  },
  {
    name: "Velvet Garden Delight (Chicken)",
    image: "/media/dish-bowl-with-egg-and-vegetables.webp",
    alt: "Boiled egg, roasted potato, sweet corn, kidney beans and capsicum with a sesame drizzle in a SALORA bowl",
    option: "lean",
    optionLabel: "Lean",
    kcal: 452,
    protein: 43,
  },
];

export const KITCHEN_PILLARS = [
  {
    icon: "olive-oil",
    title: "Cooked in olive oil",
    body: "In the pan, and in our signature lemon-herb and lemon-garlic dressings.",
  },
  {
    icon: "yogurt",
    title: "Yogurt sauces, no cream",
    body: "Rich, creamy textures crafted with hung yogurt, roasted garlic and low-fat milk.",
  },
  {
    icon: "monk-fruit",
    title: "No sugar added in our kitchen",
    body: "When a Friday dessert or glaze calls for sweetness, we sweeten gently with monk fruit.",
  },
  {
    icon: "whole-wheat",
    title: "House-made whole wheat",
    body: "Fettuccine, burger buns and bread bases made fresh from whole wheat flour.",
  },
  {
    icon: "weighed",
    title: "Every portion weighed",
    body: "Protein and carbs weighed box by box to Lean, Cut, Balance or Build.",
  },
  {
    icon: "egg-mayo",
    title: "Homemade egg mayo",
    body: "Whisked in-house from boiled egg, garlic and yogurt — never bottled mayo.",
  },
] as const;

export const KITCHEN_BULLETS = [
  { title: "Two proteins a day", body: "Lunch and dinner are never the same." },
  { title: "Fish and prawns weekly", body: "One dory dish and one prawn dish every week." },
  { title: "Veg with real protein", body: "Paneer and tofu dishes give 40 g+ in the Cut size." },
] as const;

export const COMPARE_ROWS = [
  {
    label: "Calories and protein on every meal",
    brand: "Yes, every box",
    cook: "No",
    apps: "No",
  },
  {
    label: "Portion matched to your goal",
    brand: "Yes (450–850 kcal)",
    cook: "Only if you weigh it",
    apps: "No",
  },
  {
    label: "Shopping, cooking & washing up done",
    brand: "Yes",
    cook: "No",
    apps: "Yes",
  },
  {
    label: "Olive oil & zero added sugar",
    brand: "Always",
    cook: "Up to you",
    apps: "Varies",
  },
  {
    label: "Lunch and dinner planned for 3 weeks",
    brand: "Yes, 36 rotating dishes",
    cook: "No",
    apps: "No",
  },
] as const;

export const PACKAGING_BULLETS = [
  "Every dressing bottle carries its own exact calories and protein.",
  "Dressings travel sealed; crispy tenders, buns and toast are packed apart.",
  "Separate lunch and dinner deliveries with delivery included in the plan.",
  "Delivered across Uttara, Mirpur, Gulshan and Banani.",
] as const;

export const DELIVERY_AREAS = [
  { name: "Uttara Sector 6", route: "Route C · Uttara", window: "Lunch 12:00–1:30 pm · Dinner 7:00–8:30 pm" },
  { name: "Uttara Sector 7", route: "Route C · Uttara", window: "Lunch 12:00–1:30 pm · Dinner 7:00–8:30 pm" },
  { name: "Uttara Sector 15", route: "Route C · Uttara", window: "Lunch 12:00–1:30 pm · Dinner 7:00–8:30 pm" },
  { name: "Uttara Sector 16", route: "Route C · Uttara", window: "Lunch 12:00–1:30 pm · Dinner 7:00–8:30 pm" },
  { name: "Uttara Sector 17", route: "Route C · Uttara", window: "Lunch 12:00–1:30 pm · Dinner 7:00–8:30 pm" },
  { name: "Mirpur 10", route: "Route A · Mirpur", window: "Lunch 12:00–1:30 pm · Dinner 7:00–8:30 pm" },
  { name: "Mirpur 11", route: "Route A · Mirpur", window: "Lunch 12:00–1:30 pm · Dinner 7:00–8:30 pm" },
  { name: "Mirpur 12", route: "Route A · Mirpur", window: "Lunch 12:00–1:30 pm · Dinner 7:00–8:30 pm" },
  { name: "Mirpur DOHS", route: "Route A · Mirpur", window: "Lunch 12:00–1:30 pm · Dinner 7:00–8:30 pm" },
  { name: "Gulshan 1", route: "Route B · Gulshan & Banani", window: "Lunch 12:00–1:30 pm · Dinner 7:00–8:30 pm" },
  { name: "Gulshan 2", route: "Route B · Gulshan & Banani", window: "Lunch 12:00–1:30 pm · Dinner 7:00–8:30 pm" },
  { name: "Banani", route: "Route B · Gulshan & Banani", window: "Lunch 12:00–1:30 pm · Dinner 7:00–8:30 pm" },
] as const;

export const FAQS = [
  {
    question: "Do I have to sign up for long?",
    answer:
      "No. Plans last 3, 7 or 21 days and never renew on their own. Start with the 3-day starter if you want to try first.",
  },
  {
    question: "Is breakfast included?",
    answer:
      "No. SALORA delivers lunch and dinner. Your option covers about 65% of your day, and we send a simple breakfast guide so the whole day fits.",
  },
  {
    question: "Where do you deliver?",
    answer:
      "To start: Uttara Sectors 6, 7, 15, 16 and 17; Mirpur 10, 11, 12 and Mirpur DOHS; Gulshan 1 and 2; and Banani. Lunch and dinner come in two separate deliveries, and delivery is included in the price.",
  },
  {
    question: "Can I pause?",
    answer:
      "Yes. Pause a day before 8 pm the evening before (up to 6 times a plan), and that day is added to the end of your plan.",
  },
  {
    question: "Is the calculator medical advice?",
    answer:
      "No. It gives an estimate using the Mifflin-St Jeor equation. If you are pregnant, breastfeeding, under 18 or have a medical condition, please check with your doctor before you start.",
  },
  {
    question: "How do I pay?",
    answer:
      "Pay the whole plan with bKash, or pay the first day with bKash and the rest in cash to our delivery person with your first meal. After you order, we check your payment and confirm your plan.",
  },
  {
    question: "What happens after I order?",
    answer:
      "We confirm your payment and your start date, and we check any allergies with you before your first delivery.",
  },
  {
    question: "Paneer or tofu?",
    answer: "Every Paneer/Tofu dish can be made with either. Choose when you order.",
  },
] as const;

export const ALLERGEN_LEGEND = [
  { code: "D", label: "Dairy" },
  { code: "E", label: "Egg" },
  { code: "F", label: "Fish" },
  { code: "G", label: "Gluten" },
  { code: "S", label: "Soy" },
  { code: "Se", label: "Sesame" },
  { code: "Sh", label: "Shellfish" },
] as const;

export const CALCULATOR_CONFIG: CalculatorConfig = {
  mealShare: 0.65,
  mealsPerDay: 2,
  minAge: 18,
  maxAge: 64,
  floorKcal: {
    female: 1200,
    male: 1500,
  },
  extraPortionThreshold: 950,
  goals: [
    { key: "lose", label: "Lose fat", adjustment: -0.2 },
    { key: "maintain", label: "Stay steady", adjustment: 0 },
    { key: "gain", label: "Build muscle", adjustment: 0.1 },
  ],
  activityLevels: [
    { label: "Desk job, little exercise", factor: 1.2 },
    { label: "Lightly active: walk, 1–3 workouts a week", factor: 1.375 },
    { label: "Gym 3–5 days a week", factor: 1.55 },
    { label: "Gym 5–6 days a week", factor: 1.725 },
    { label: "Hard training or physical job", factor: 1.9 },
  ],
};

export const MENU_DISHES = rawMenu as MenuDish[];
export const WEEKDAYS_ORDER = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday"] as const;

export function dishCategory(dish: MenuDish): "chicken" | "seafood" | "veg" {
  const n = dish.name.toLowerCase();
  if (n.includes("prawn") || n.includes("dory") || n.includes("fish")) return "seafood";
  if (n.includes("paneer") || n.includes("tofu") || (n.includes("soya") && !n.includes("chicken"))) return "veg";
  return "chicken";
}

export function dishThumb(name: string): string | null {
  const n = name.toLowerCase();
  if (n.includes("lemon herb chicken")) return "/media/dish-lemon-chicken-herb-bowl.webp";
  if (n.includes("fettuccine") && n.includes("chicken")) return "/media/dish-creamy-garlic-fettuccine-with-sliced-chicken.webp";
  if (n.includes("kabab") || n.includes("kebab")) return "/media/dish-charred-chicken-kebab-bowl-with-rice.webp";
  if (n.includes("dory")) return "/media/dish-crispy-fish-bowl-with-sesame-drizzle.webp";
  if (n.includes("korean paneer")) return "/media/dish-smoky-tofu-bowl-with-rice-and-beans.webp";
  if (n.includes("velvet garden delight") && n.includes("chicken")) return "/media/dish-bowl-with-egg-and-vegetables.webp";
  if (n.includes("velvet garden delight") && n.includes("paneer")) return "/media/dish-creamy-mint-paneer-bowl.webp";
  if (n.includes("lemon garlic chicken")) return "/media/dish-umami-chicken-vegetable-rice-bowl.webp";
  return null;
}

/** Shown on /consultation. Fill in the real details; empty fields show "Profile coming soon". */
export const NUTRITIONIST = { name: "", credentials: "", bio: "", photo: "" };

/**
 * Reels for "How we prep". With a video file (in public/media, sound removed) the reel plays by itself.
 * Without one, its Instagram cover is shown and it opens on Instagram.
 */
export const PREP_REELS: { url: string; title: string; video?: string; poster?: string }[] = [
  {
    url: "https://www.instagram.com/reel/Dg9pu9KNSLN/",
    title: "Velvet Garden Delight",
    video: "/media/reel-velvet-garden.mp4",
    poster: "/media/reel-velvet-garden.jpg",
  },
  { url: "https://www.instagram.com/reel/DgsMoS0CddT/", title: "Pre-sale lunch and dinner" },
  {
    url: "https://www.instagram.com/reel/DgPyuMJTY4x/",
    title: "Chicken Kabab Harvest Bowl",
    video: "/media/reel-kabab-bowl.mp4",
    poster: "/media/reel-kabab-bowl.jpg",
  },
];
