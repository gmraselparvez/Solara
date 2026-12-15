import { collectMediaIds } from "./fields";
import { getMediaMap, type MediaMap } from "./media";
import { SECTION_TYPES, isSectionType, sectionSchemas, type SectionDataMap, type SectionType } from "./sections";
import { SETTINGS_GROUPS, parseSiteSettings, type SiteSettings } from "./settings";
import type { Db } from "./db";

/* ------------------------------------------------------------------ settings */

export interface SiteSettingsView {
  settings: SiteSettings;
  media: MediaMap;
}

export async function getSiteSettings(db: Db): Promise<SiteSettingsView> {
  const { data, error } = await db.from("site_settings").select("data").eq("id", 1).maybeSingle();
  if (error) throw new Error(`Loading settings: ${error.message}`);
  const settings = parseSiteSettings(data?.data);
  const ids = new Set<string>();
  for (const [key, group] of Object.entries(SETTINGS_GROUPS)) {
    collectMediaIds(group.fields, settings[key as keyof SiteSettings], ids);
  }
  return { settings, media: await getMediaMap(db, ids) };
}

/* ------------------------------------------------------------------- pages */

export type ResolvedSection = {
  [K in SectionType]: { id: string; type: K; data: SectionDataMap[K] };
}[SectionType];

export interface PageView {
  id: string;
  slug: string;
  title: string;
  seoTitle: string | null;
  seoDescription: string | null;
  ogImageId: string | null;
  sections: ResolvedSection[];
  media: MediaMap;
}

/**
 * A published page with its visible sections in order. Sections with an unknown
 * type or invalid data are skipped (and logged) instead of breaking the page.
 */
export async function getPage(db: Db, slug: string): Promise<PageView | null> {
  const { data: page, error } = await db
    .from("pages")
    .select("id, slug, title, seo_title, seo_description, og_image_id, is_published, page_sections(id, type, position, is_visible, data)")
    .eq("slug", slug)
    .eq("is_published", true)
    .maybeSingle();
  if (error) throw new Error(`Loading page "${slug}": ${error.message}`);
  if (!page) return null;

  const sections: ResolvedSection[] = [];
  const mediaIds = new Set<string>();
  if (page.og_image_id) mediaIds.add(page.og_image_id);

  const rows = [...(page.page_sections ?? [])].filter((s) => s.is_visible).sort((a, b) => a.position - b.position);
  for (const row of rows) {
    if (!isSectionType(row.type)) {
      console.warn(`Skipping unknown section type "${row.type}" on page "${slug}"`);
      continue;
    }
    const parsed = sectionSchemas[row.type].safeParse(row.data ?? {});
    if (!parsed.success) {
      console.warn(`Skipping invalid "${row.type}" section on page "${slug}":`, parsed.error.issues);
      continue;
    }
    collectMediaIds(SECTION_TYPES[row.type].fields, parsed.data, mediaIds);
    sections.push({ id: row.id, type: row.type, data: parsed.data } as ResolvedSection);
  }

  return {
    id: page.id,
    slug: page.slug,
    title: page.title,
    seoTitle: page.seo_title,
    seoDescription: page.seo_description,
    ogImageId: page.og_image_id,
    sections,
    media: await getMediaMap(db, mediaIds),
  };
}

/* ------------------------------------------------------- options & prices */

export interface PlanPriceView {
  days: number;
  label: string;
  total: number;
  perDay: number;
  perMeal: number;
  isFeatured: boolean;
}

export interface CalorieOptionView {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  description: string;
  goal: "lose" | "maintain" | "gain";
  kcalPerMeal: number;
  proteinG: number;
  dailyNeedKcal: number;
  prices: PlanPriceView[];
}

export async function getCalorieOptions(db: Db, mealsPerDay = 2): Promise<CalorieOptionView[]> {
  const { data, error } = await db
    .from("calorie_options")
    .select("*, plan_prices(days, label, price_total, is_featured)")
    .eq("is_active", true)
    .order("position");
  if (error) throw new Error(`Loading calorie options: ${error.message}`);
  return (data ?? []).map((o) => ({
    id: o.id,
    slug: o.slug,
    name: o.name,
    tagline: o.tagline,
    description: o.description,
    goal: o.goal as CalorieOptionView["goal"],
    kcalPerMeal: o.kcal_per_meal,
    proteinG: o.protein_g,
    dailyNeedKcal: o.daily_need_kcal,
    prices: [...(o.plan_prices ?? [])]
      .sort((a, b) => a.days - b.days)
      .map((p) => {
        const perDay = Math.round(p.price_total / p.days);
        return {
          days: p.days,
          label: p.label,
          total: p.price_total,
          perDay,
          perMeal: Math.round(perDay / mealsPerDay),
          isFeatured: p.is_featured,
        };
      }),
  }));
}

/* -------------------------------------------------------------------- menu */

export interface MenuDishView {
  id: string;
  name: string;
  description: string;
  allergens: string[];
  imageId: string | null;
  /** Nutrition per option slug. */
  nutrition: Record<string, { kcal: number; proteinG: number }>;
}

export interface MenuDayView {
  weekday: number;
  lunch: MenuDishView | null;
  dinner: MenuDishView | null;
}

export interface MenuWeekView {
  week: number;
  days: MenuDayView[];
  media: MediaMap;
}

export async function getMenuWeek(db: Db, week: number): Promise<MenuWeekView> {
  const { data, error } = await db
    .from("menu_slots")
    .select(
      "weekday, meal, dishes(id, name, description, allergens, image_id, is_active, dish_nutrition(kcal, protein_g, calorie_options(slug)))",
    )
    .eq("week", week)
    .order("weekday");
  if (error) throw new Error(`Loading menu week ${week}: ${error.message}`);

  const byDay = new Map<number, MenuDayView>();
  const imageIds = new Set<string>();
  for (const slot of data ?? []) {
    const dish = slot.dishes;
    if (!dish || !dish.is_active) continue;
    const view: MenuDishView = {
      id: dish.id,
      name: dish.name,
      description: dish.description,
      allergens: dish.allergens,
      imageId: dish.image_id,
      nutrition: Object.fromEntries(
        (dish.dish_nutrition ?? [])
          .filter((n) => n.calorie_options)
          .map((n) => [n.calorie_options!.slug, { kcal: n.kcal, proteinG: n.protein_g }]),
      ),
    };
    if (dish.image_id) imageIds.add(dish.image_id);
    const day = byDay.get(slot.weekday) ?? { weekday: slot.weekday, lunch: null, dinner: null };
    if (slot.meal === "lunch") day.lunch = view;
    else day.dinner = view;
    byDay.set(slot.weekday, day);
  }
  return {
    week,
    days: [...byDay.values()].sort((a, b) => a.weekday - b.weekday),
    media: await getMediaMap(db, imageIds),
  };
}

/* ---------------------------------------------------------- delivery areas */

export interface DeliveryAreaView {
  id: string;
  name: string;
  route: string;
}

export async function getDeliveryAreas(db: Db): Promise<DeliveryAreaView[]> {
  const { data, error } = await db.from("delivery_areas").select("id, name, route").eq("is_active", true).order("position");
  if (error) throw new Error(`Loading delivery areas: ${error.message}`);
  return data ?? [];
}

export type { SectionDataMap, SectionType };
