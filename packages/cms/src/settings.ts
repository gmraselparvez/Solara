import { schemaFromFields, type FieldDef, type InferFields } from "./fields";

/**
 * Site-wide settings, grouped the way they appear in the dashboard.
 * Every group is validated and its form generated from these definitions.
 */
export const SETTINGS_GROUPS = {
  brand: {
    label: "Brand",
    description: "Name, tagline and logo used across the site.",
    fields: [
      { kind: "text", name: "name", label: "Brand name", required: true, max: 60 },
      { kind: "text", name: "tagline", label: "Tagline", max: 120 },
      { kind: "media", name: "logo", label: "Logo (dark, for light backgrounds)", accept: "image" },
      { kind: "media", name: "logoOnDark", label: "Logo for dark backgrounds", accept: "image" },
      { kind: "text", name: "announcement", label: "Announcement bar (leave empty to hide)", max: 160 },
    ],
  },
  navigation: {
    label: "Navigation",
    description: "Links in the top menu and the main button.",
    fields: [
      { kind: "list", name: "items", label: "Menu links", itemLabel: "Link", max: 8, fields: [
        { kind: "text", name: "label", label: "Label", required: true, max: 40 },
        { kind: "url", name: "href", label: "Link", required: true },
      ] },
      { kind: "link", name: "cta", label: "Main button" },
      { kind: "text", name: "mobileBar", label: "Text in the sticky bar on phones (empty hides the bar)", max: 60 },
    ],
  },
  contact: {
    label: "Contact",
    description: "How customers reach SALORA.",
    fields: [
      { kind: "text", name: "phone", label: "Phone", max: 40 },
      { kind: "text", name: "whatsapp", label: "WhatsApp number (international format, e.g. 8801XXXXXXXXX)", max: 20 },
      { kind: "text", name: "email", label: "Email", max: 120 },
      { kind: "text", name: "area", label: "Service area", max: 120 },
      { kind: "url", name: "instagram", label: "Instagram link" },
      { kind: "url", name: "facebook", label: "Facebook link" },
    ],
  },
  footer: {
    label: "Footer",
    description: "Text at the bottom of every page.",
    fields: [
      { kind: "textarea", name: "about", label: "Short description", rows: 2 },
      { kind: "list", name: "notices", label: "Notices", itemLabel: "Notice", max: 6, fields: [
        { kind: "text", name: "text", label: "Notice", required: true, max: 200 },
      ] },
      { kind: "text", name: "copyright", label: "Copyright line", max: 120 },
    ],
  },
  seo: {
    label: "Search & sharing",
    description: "Defaults for Google results and link previews.",
    fields: [
      { kind: "text", name: "titleTemplate", label: "Title template (%s is the page title)", max: 80 },
      { kind: "textarea", name: "description", label: "Default description", rows: 2, max: 300 },
      { kind: "media", name: "ogImage", label: "Default share image (1200 × 630)", accept: "image" },
    ],
  },
  theme: {
    label: "Design",
    description: "Brand colours and fonts. Changes apply to the whole site.",
    fields: [
      { kind: "color", name: "primary", label: "Primary (buttons, headings)", required: true },
      { kind: "color", name: "onPrimary", label: "Text on primary", required: true },
      { kind: "color", name: "deep", label: "Deep green (footer)", required: true },
      { kind: "color", name: "cream", label: "Cream background", required: true },
      { kind: "color", name: "muted", label: "Light beige background", required: true },
      { kind: "color", name: "gold", label: "Warm gold (small labels)", required: true },
      { kind: "color", name: "text", label: "Body text", required: true },
      { kind: "color", name: "textMuted", label: "Secondary text", required: true },
      { kind: "color", name: "border", label: "Borders", required: true },
      { kind: "text", name: "headingFont", label: "Heading font (Google Fonts family name)", required: true, max: 60 },
      { kind: "text", name: "bodyFont", label: "Body font (Google Fonts family name)", required: true, max: 60 },
      { kind: "number", name: "radius", label: "Corner roundness (px)", min: 0, max: 32, step: 1 },
    ],
  },
  currency: {
    label: "Currency",
    description: "How prices are shown.",
    fields: [
      { kind: "text", name: "symbol", label: "Symbol", required: true, max: 6 },
      { kind: "text", name: "locale", label: "Number format locale (e.g. en-US)", required: true, max: 12 },
    ],
  },
  calculator: {
    label: "Calculator",
    description: "Formula settings for the SALORA Calorie Calculator. Have the dietitian review changes.",
    fields: [
      { kind: "number", name: "mealShare", label: "Share of the day covered by SALORA (0.65 = 65%)", min: 0.2, max: 1, step: 0.01 },
      { kind: "number", name: "mealsPerDay", label: "Meals per day", min: 1, max: 4, step: 1 },
      { kind: "number", name: "minAge", label: "Minimum age", min: 10, max: 30, step: 1 },
      { kind: "number", name: "maxAge", label: "Maximum age", min: 40, max: 100, step: 1 },
      { kind: "number", name: "floorFemale", label: "Daily minimum, women (kcal)", min: 800, max: 2500, step: 50 },
      { kind: "number", name: "floorMale", label: "Daily minimum, men (kcal)", min: 800, max: 3000, step: 50 },
      { kind: "number", name: "extraPortionThreshold", label: "Suggest an extra portion above (kcal per meal)", min: 500, max: 2000, step: 10 },
      { kind: "list", name: "goals", label: "Goals", itemLabel: "Goal", max: 3, fields: [
        { kind: "select", name: "key", label: "Goal", options: [
          { value: "lose", label: "Lose" },
          { value: "maintain", label: "Maintain" },
          { value: "gain", label: "Gain" },
        ] },
        { kind: "text", name: "label", label: "Label", required: true, max: 40 },
        { kind: "number", name: "adjustment", label: "Change to daily calories (-0.2 = 20% less)", min: -0.4, max: 0.4, step: 0.01 },
      ] },
      { kind: "list", name: "activityLevels", label: "Activity levels", itemLabel: "Level", max: 8, fields: [
        { kind: "text", name: "label", label: "Label", required: true, max: 80 },
        { kind: "number", name: "factor", label: "Activity factor", min: 1, max: 2.5, step: 0.005 },
      ] },
    ],
  },
  orders: {
    label: "Orders",
    description: "Checkout, payment and Day Pause rules. The database enforces these on every order.",
    fields: [
      { kind: "boolean", name: "isOpen", label: "Taking new orders", help: "Turn off when the pilot is full" },
      { kind: "text", name: "closedMessage", label: "Message when not taking orders", max: 200 },
      { kind: "number", name: "pauseCutoffHour", label: "Day Pause cut-off (hour the evening before, 24h, Dhaka time)", min: 12, max: 23, step: 1 },
      { kind: "number", name: "maxPauses", label: "Maximum paused days per plan", min: 0, max: 30, step: 1 },
      { kind: "number", name: "basmatiPerDay", label: "Basmati instead of brown rice (Tk per day)", min: 0, max: 500, step: 5 },
      { kind: "text", name: "menuStartDate", label: "Menu rotation starts (a Sunday, YYYY-MM-DD)", help: "Week 1 of the menu begins on this date, then weeks repeat", max: 10 },
      { kind: "number", name: "menuWeeks", label: "Weeks in the menu rotation", min: 1, max: 6, step: 1 },
      { kind: "text", name: "bkashNumber", label: "bKash number customers pay to", max: 20 },
      { kind: "text", name: "nagadNumber", label: "Nagad number customers pay to", max: 20 },
      {
        kind: "boolean",
        name: "cashOnDelivery",
        label: "Allow cash on first delivery",
        help: "Customers pay the first day by bKash/Nagad, then the rest in cash with their first meal",
      },
      { kind: "textarea", name: "paymentInstructions", label: "Payment instructions at checkout", rows: 3 },
    ],
  },
} as const satisfies Record<string, { label: string; description: string; fields: readonly FieldDef[] }>;

export type SettingsGroup = keyof typeof SETTINGS_GROUPS;
export const SETTINGS_GROUP_KEYS = Object.keys(SETTINGS_GROUPS) as SettingsGroup[];

export type SiteSettings = { [K in SettingsGroup]: InferFields<(typeof SETTINGS_GROUPS)[K]["fields"]> };

export const settingsGroupSchemas = Object.fromEntries(
  SETTINGS_GROUP_KEYS.map((key) => [key, schemaFromFields(SETTINGS_GROUPS[key].fields)]),
) as { [K in SettingsGroup]: ReturnType<typeof schemaFromFields> };

export function parseSettingsGroup<K extends SettingsGroup>(key: K, value: unknown): SiteSettings[K] {
  return settingsGroupSchemas[key].parse(value ?? {}) as SiteSettings[K];
}

/** Parse the stored settings row, falling back to defaults for any invalid group. */
export function parseSiteSettings(data: unknown): SiteSettings {
  const record = (data && typeof data === "object" ? data : {}) as Record<string, unknown>;
  const out = {} as Record<SettingsGroup, unknown>;
  for (const key of SETTINGS_GROUP_KEYS) {
    const result = settingsGroupSchemas[key].safeParse(record[key] ?? DEFAULT_SETTINGS[key]);
    out[key] = result.success ? result.data : DEFAULT_SETTINGS[key];
  }
  return out as SiteSettings;
}

/** Brand defaults: the SALORA design system as of November 2026. */
export const DEFAULT_SETTINGS: SiteSettings = {
  brand: { name: "SALORA", tagline: "Elevate Your Taste", logo: null, logoOnDark: null, announcement: "" },
  navigation: {
    items: [
      { label: "Menu", href: "/#menu" },
      { label: "How it works", href: "/#how" },
      { label: "Plans", href: "/plans" },
    ],
    cta: { label: "Find my option", href: "/calculator" },
    mobileBar: "Meals from Tk 760 a day",
  },
  contact: { phone: "", whatsapp: "", email: "", area: "Uttara, Mirpur, Gulshan and Banani, Dhaka", instagram: "https://www.instagram.com/eat_salora", facebook: "" },
  footer: {
    about: "Chef-made lunch and dinner, weighed to your body and your goal. Sunday to Friday, Saturday off.",
    notices: [
      { text: "Menu may vary slightly." },
      { text: "Before placing your order, please inform us of any food allergies." },
      { text: "Calories and protein are estimates from our recipes, not lab tests." },
    ],
    copyright: "© SALORA",
  },
  seo: {
    titleTemplate: "%s · SALORA",
    description: "Chef-made lunch and dinner portioned to your calorie needs. Lean, Cut, Balance and Build meal plans delivered in Dhaka.",
    ogImage: null,
  },
  theme: {
    primary: "#034D2C",
    onPrimary: "#FFFFFF",
    deep: "#0C3321",
    cream: "#FBEFE1",
    muted: "#F6EBDD",
    gold: "#54472C",
    text: "#1D1D1B",
    textMuted: "#6B6556",
    border: "#E6D8C3",
    headingFont: "Playfair Display",
    bodyFont: "Poppins",
    radius: 16,
  },
  currency: { symbol: "Tk", locale: "en-US" },
  calculator: {
    mealShare: 0.65,
    mealsPerDay: 2,
    minAge: 18,
    maxAge: 64,
    floorFemale: 1200,
    floorMale: 1500,
    extraPortionThreshold: 950,
    goals: [
      { key: "lose", label: "Lose fat", adjustment: -0.2 },
      { key: "maintain", label: "Stay steady", adjustment: 0 },
      { key: "gain", label: "Build muscle", adjustment: 0.1 },
    ],
    activityLevels: [
      { label: "Desk job, little exercise", factor: 1.2 },
      { label: "Lightly active: walk, 1-3 workouts a week", factor: 1.375 },
      { label: "Gym 3-5 days a week", factor: 1.55 },
      { label: "Gym 5-6 days a week", factor: 1.725 },
      { label: "Hard training or physical job", factor: 1.9 },
    ],
  },
  orders: {
    isOpen: true,
    closedMessage: "This round is full. Join the waiting list on WhatsApp and we'll message you when spots open.",
    pauseCutoffHour: 20,
    maxPauses: 6,
    basmatiPerDay: 30,
    menuStartDate: "2026-12-06",
    menuWeeks: 3,
    bkashNumber: "",
    nagadNumber: "",
    cashOnDelivery: true,
    paymentInstructions: "Send the amount above with \"Payment\" as the reference, then enter the Transaction ID below. We confirm within 1 hour.",
  },
};
