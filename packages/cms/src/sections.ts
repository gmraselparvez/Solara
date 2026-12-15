import { schemaFromFields, type FieldDef, type InferFields } from "./fields";

/**
 * Page section registry. Each entry defines the editable fields of one section
 * type. The website renders a matching component per type; the dashboard builds
 * the form from `fields`. To add a section type: add it here, then add a
 * renderer in apps/web/src/components/sections.
 */

const kicker = { kind: "text", name: "kicker", label: "Small label above the heading", max: 80 } as const satisfies FieldDef;
const heading = { kind: "text", name: "heading", label: "Heading", required: true, max: 160 } as const satisfies FieldDef;
const body = { kind: "textarea", name: "body", label: "Text", rows: 3 } as const satisfies FieldDef;
const anchor = { kind: "text", name: "anchor", label: "Anchor id (for links like /#menu)", max: 40 } as const satisfies FieldDef;
const tone = {
  kind: "select",
  name: "tone",
  label: "Background",
  options: [
    { value: "default", label: "White" },
    { value: "cream", label: "Cream" },
    { value: "muted", label: "Light beige" },
    { value: "brand", label: "Brand green" },
  ],
} as const satisfies FieldDef;


/** Interface icons (Lucide, the Astryx neutral theme's icon set). Values map to
 * components in @salora/ui/components/icon. */
export const ICON_OPTIONS = [
  { value: "truck", label: "Delivery truck" },
  { value: "clock", label: "Clock" },
  { value: "timer", label: "Timer" },
  { value: "pause", label: "Pause" },
  { value: "calendar", label: "Calendar" },
  { value: "refresh", label: "Repeat / renew" },
  { value: "leaf", label: "Leaf" },
  { value: "salad", label: "Salad" },
  { value: "soup", label: "Soup" },
  { value: "utensils", label: "Fork and knife" },
  { value: "chef-hat", label: "Chef hat" },
  { value: "flame", label: "Flame / calories" },
  { value: "scale", label: "Scale" },
  { value: "calculator", label: "Calculator" },
  { value: "dumbbell", label: "Dumbbell" },
  { value: "wheat", label: "Wheat" },
  { value: "droplet", label: "Droplet / oil" },
  { value: "egg", label: "Egg" },
  { value: "package", label: "Package" },
  { value: "shield-check", label: "Shield / safety" },
  { value: "badge-check", label: "Badge / verified" },
  { value: "heart", label: "Heart" },
  { value: "sparkles", label: "Sparkles" },
  { value: "map-pin", label: "Map pin" },
  { value: "message", label: "Message" },
  { value: "star", label: "Star" },
] as const;

const icon = { kind: "select", name: "icon", label: "Icon", options: ICON_OPTIONS } as const satisfies FieldDef;

export const SECTION_TYPES = {
  hero: {
    label: "Hero",
    description: "Top of the page: headline, buttons, reassurance chips and a photo with floating info cards.",
    fields: [
      { kind: "text", name: "kicker", label: "Pill above the headline (e.g. area served)", max: 80 },
      heading,
      body,
      { kind: "link", name: "primaryCta", label: "Main button" },
      { kind: "link", name: "secondaryCta", label: "Second button" },
      { kind: "list", name: "proofs", label: "Reassurance chips under the buttons", itemLabel: "Chip", max: 4, fields: [
        icon,
        { kind: "text", name: "text", label: "Text", required: true, max: 40 },
      ] },
      { kind: "select", name: "visual", label: "Right side of the hero", options: [
        { value: "photo", label: "Photo or video (below), with the floating cards" },
        { value: "tenders", label: "Velvet Garden Delight (Chicken) photo, with Lean calories and protein from the menu" },
      ] },
      { kind: "media", name: "media", label: "Photo or video", accept: "any" },
      { kind: "group", name: "card", label: "Floating dish card on the photo", fields: [
        { kind: "text", name: "eyebrow", label: "Small label (e.g. Lunch on the Cut plan)", max: 40 },
        { kind: "text", name: "title", label: "Dish name", max: 60 },
        { kind: "text", name: "stats", label: "Numbers (e.g. 599 kcal · 42 g protein)", max: 60 },
      ] },
      { kind: "group", name: "badge", label: "Floating price badge on the photo", fields: [
        { kind: "text", name: "label", label: "Small label (e.g. From)", max: 20 },
        { kind: "text", name: "value", label: "Value (e.g. Tk 760/day)", max: 24 },
      ] },
      { kind: "text", name: "note", label: "Small note (optional)", max: 160 },
      tone,
    ],
  },
  steps: {
    label: "Steps",
    description: "Numbered steps, e.g. how it works.",
    fields: [
      anchor,
      kicker,
      heading,
      body,
      { kind: "list", name: "items", label: "Steps", itemLabel: "Step", max: 8, fields: [
        icon,
        { kind: "text", name: "title", label: "Title", required: true, max: 80 },
        { kind: "textarea", name: "body", label: "Text", rows: 2 },
      ] },
      tone,
    ],
  },
  options: {
    label: "Calorie options",
    description: "Each calorie option as a portion that fills up with its calories. Names, calories and prices come from Plans & prices.",
    fields: [
      anchor,
      kicker,
      heading,
      body,
      { kind: "media", name: "media", label: "Dish photo beside the portions (a real SALORA dish)", accept: "image" },
      { kind: "text", name: "priceNote", label: "Text after the price", max: 60 },
      tone,
    ],
  },
  menu: {
    label: "Weekly menu",
    description: "The menu for one week of the rotation, with calories per option.",
    fields: [
      anchor,
      kicker,
      heading,
      body,
      { kind: "number", name: "week", label: "Which week of the rotation", min: 1, max: 6, step: 1 },
      { kind: "select", name: "layout", label: "Layout", options: [
        { value: "carousel", label: "Swipeable dish cards" },
        { value: "table", label: "Day-by-day table" },
      ] },
      { kind: "textarea", name: "footnote", label: "Footnote (allergen key, notices)", rows: 2 },
      tone,
    ],
  },
  features: {
    label: "Features with photo",
    description: "A photo next to a grid of short points.",
    fields: [
      anchor,
      kicker,
      heading,
      body,
      { kind: "media", name: "media", label: "Photo or video", accept: "any" },
      { kind: "select", name: "mediaPosition", label: "Photo position", options: [
        { value: "left", label: "Left" },
        { value: "right", label: "Right" },
      ] },
      { kind: "list", name: "items", label: "Points", itemLabel: "Point", max: 12, fields: [
        { kind: "text", name: "title", label: "Title", required: true, max: 80 },
        { kind: "textarea", name: "body", label: "Text", rows: 2 },
      ] },
      { kind: "text", name: "note", label: "Small note", max: 160 },
      tone,
    ],
  },
  kitchen: {
    label: "How we cook",
    description: "The SALORA kitchen: circled icons with what goes into every meal, a green title band and a footer line.",
    fields: [
      anchor,
      { kind: "text", name: "heading", label: "Heading", required: true, max: 60 },
      { kind: "text", name: "subheading", label: "Line under the heading", max: 80 },
      { kind: "text", name: "band", label: "Green band title", max: 60 },
      { kind: "list", name: "items", label: "Kitchen points", itemLabel: "Point", max: 9, fields: [
        { kind: "select", name: "icon", label: "Icon", options: [
          { value: "olive-oil", label: "Olive oil" },
          { value: "yogurt", label: "Yogurt bowl" },
          { value: "monk-fruit", label: "Monk fruit" },
          { value: "whole-wheat", label: "Whole wheat" },
          { value: "weighed", label: "Kitchen scale" },
          { value: "egg-mayo", label: "Egg" },
        ] },
        { kind: "text", name: "title", label: "Title", required: true, max: 60 },
        { kind: "textarea", name: "body", label: "Text", rows: 2, max: 200 },
      ] },
      { kind: "text", name: "footerHeading", label: "Footer heading", max: 80 },
      { kind: "text", name: "footerText", label: "Footer line", max: 200 },
      { kind: "link", name: "cta", label: "Call to action" },
      { kind: "text", name: "note", label: "Small notice at the bottom", max: 160 },
      { kind: "media", name: "background", label: "Background texture (optional)", accept: "image" },
    ],
  },
  hyped: {
    label: "Most hyped dishes",
    description: "A 3D carousel of dish photos: the middle one faces you with its name and numbers, the others turn away. Visitors swipe or tap the dots.",
    fields: [
      anchor,
      heading,
      body,
      { kind: "list", name: "items", label: "Dishes", itemLabel: "Dish", max: 10, fields: [
        { kind: "media", name: "media", label: "Dish photo (portrait works best)", accept: "image" },
        { kind: "text", name: "name", label: "Dish name", required: true, max: 60 },
        { kind: "text", name: "note", label: "Short line under the name (optional)", max: 90 },
        // Nutrition line, e.g. "Build · 848 kcal · 57 g protein". Numbers must come from the approved menu.
        { kind: "select", name: "option", label: "Calorie option shown", options: [
          { value: "none", label: "Don't show" },
          { value: "lean", label: "Lean" },
          { value: "cut", label: "Cut" },
          { value: "balance", label: "Balance" },
          { value: "build", label: "Build" },
        ] },
        { kind: "number", name: "kcal", label: "Calories (kcal) for that option", help: "From the menu (Dashboard → Menu).", min: 0, max: 1500, step: 1 },
        { kind: "number", name: "protein", label: "Protein (g) for that option", min: 0, max: 200, step: 1 },
      ] },
      tone,
    ],
  },
  highlights: {
    label: "Highlights band",
    description: "A slim band of 3-4 key facts with icons, usually right under the hero.",
    fields: [
      { kind: "list", name: "items", label: "Facts", itemLabel: "Fact", max: 4, fields: [
        icon,
        { kind: "text", name: "title", label: "Title", required: true, max: 40 },
        { kind: "text", name: "body", label: "Text", max: 90 },
      ] },
      tone,
    ],
  },
  story: {
    label: "Story with photo or video",
    description: "A photo or short muted video next to a heading, text and icon bullets.",
    fields: [
      anchor,
      kicker,
      heading,
      body,
      { kind: "media", name: "media", label: "Photo or video (videos play muted on loop)", accept: "any" },
      { kind: "media", name: "poster", label: "Video cover image (shown while the video loads)", accept: "image" },
      { kind: "select", name: "layout", label: "Layout", options: [
        { value: "side", label: "Photo or video beside the text" },
        { value: "film", label: "Big film frame under the heading: grows as you scroll, video waits for a play button" },
      ] },
      { kind: "select", name: "mediaPosition", label: "Media position (beside-the-text layout)", options: [
        { value: "left", label: "Left" },
        { value: "right", label: "Right" },
      ] },
      { kind: "list", name: "bullets", label: "Bullet points", itemLabel: "Bullet", max: 6, fields: [
        icon,
        { kind: "text", name: "text", label: "Text", required: true, max: 120 },
      ] },
      { kind: "link", name: "cta", label: "Button" },
      tone,
    ],
  },
  compare: {
    label: "Comparison table",
    description: "Compare SALORA with alternatives. Write yes or no in a cell to show a tick or a cross.",
    fields: [
      anchor,
      kicker,
      heading,
      body,
      { kind: "text", name: "brandColumn", label: "Your column title", max: 30 },
      { kind: "text", name: "columnA", label: "Second column title", max: 30 },
      { kind: "text", name: "columnB", label: "Third column title", max: 30 },
      { kind: "list", name: "rows", label: "Rows", itemLabel: "Row", max: 10, fields: [
        { kind: "text", name: "label", label: "What is compared", required: true, max: 80 },
        { kind: "text", name: "brand", label: "Your value (yes / no / text)", max: 60 },
        { kind: "text", name: "a", label: "Second column (yes / no / text)", max: 60 },
        { kind: "text", name: "b", label: "Third column (yes / no / text)", max: 60 },
      ] },
      { kind: "text", name: "footnote", label: "Footnote", max: 200 },
      tone,
    ],
  },
  testimonials: {
    label: "Customer reviews",
    description: "Real customer quotes only. The section stays hidden until at least one review is added.",
    fields: [
      anchor,
      kicker,
      heading,
      { kind: "list", name: "items", label: "Reviews", itemLabel: "Review", max: 9, fields: [
        { kind: "textarea", name: "quote", label: "What they said", required: true, rows: 3, max: 400 },
        { kind: "text", name: "name", label: "Name", required: true, max: 60 },
        { kind: "text", name: "detail", label: "Detail (e.g. Cut plan, 21 days)", max: 60 },
        { kind: "media", name: "photo", label: "Photo (with their permission)", accept: "image" },
      ] },
      tone,
    ],
  },
  faq: {
    label: "Questions",
    description: "Frequently asked questions.",
    fields: [
      anchor,
      kicker,
      heading,
      { kind: "list", name: "items", label: "Questions", itemLabel: "Question", max: 30, fields: [
        { kind: "text", name: "question", label: "Question", required: true, max: 200 },
        { kind: "textarea", name: "answer", label: "Answer", rows: 3 },
      ] },
      tone,
    ],
  },
  calculator: {
    label: "Calorie calculator",
    description: "The SALORA Calorie Calculator. Formula settings live in Settings → Calculator.",
    fields: [
      kicker,
      heading,
      body,
      { kind: "text", name: "resultHeading", label: "Result heading", max: 80 },
      { kind: "text", name: "ctaLabel", label: "Button text (option name is added)", max: 60 },
      { kind: "textarea", name: "explainer", label: "How we calculate this", rows: 5 },
      { kind: "textarea", name: "referralMessage", label: "Message when we refer someone to the dietitian", rows: 3 },
      tone,
    ],
  },
  plans: {
    label: "Plans & prices",
    description: "Option picker and plan prices. Prices come from Plans & prices.",
    fields: [anchor, kicker, heading, body, { kind: "textarea", name: "footnote", label: "Footnote", rows: 2 }, tone],
  },
  cta: {
    label: "Call to action",
    description: "A short banner with one button.",
    fields: [
      kicker,
      heading,
      body,
      { kind: "link", name: "button", label: "Main button" },
      { kind: "link", name: "secondaryButton", label: "Second button" },
      { kind: "media", name: "media", label: "Photo beside the text (optional)", accept: "image" },
      tone,
    ],
  },
  media: {
    label: "Photo or video",
    description: "A single large photo or video with an optional caption.",
    fields: [
      anchor,
      { kind: "text", name: "heading", label: "Heading", max: 160 },
      { kind: "media", name: "media", label: "Photo or video", accept: "any" },
      { kind: "text", name: "caption", label: "Caption", max: 200 },
      tone,
    ],
  },
} as const satisfies Record<string, { label: string; description: string; fields: readonly FieldDef[] }>;

export type SectionType = keyof typeof SECTION_TYPES;
export const SECTION_TYPE_KEYS = Object.keys(SECTION_TYPES) as SectionType[];

export type SectionDataMap = { [K in SectionType]: InferFields<(typeof SECTION_TYPES)[K]["fields"]> };

export const sectionSchemas = Object.fromEntries(
  SECTION_TYPE_KEYS.map((type) => [type, schemaFromFields(SECTION_TYPES[type].fields)]),
) as { [K in SectionType]: ReturnType<typeof schemaFromFields> };

export function isSectionType(value: string): value is SectionType {
  return value in SECTION_TYPES;
}

export function parseSectionData<T extends SectionType>(type: T, data: unknown): SectionDataMap[T] {
  return sectionSchemas[type].parse(data ?? {}) as SectionDataMap[T];
}
