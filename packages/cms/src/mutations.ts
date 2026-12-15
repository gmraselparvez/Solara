import { z } from "zod";
import { emptyValue } from "./fields";
import { CACHE_TAGS } from "./cache-tags";
import { SECTION_TYPES, isSectionType, sectionSchemas, type SectionType } from "./sections";
import { SETTINGS_GROUPS, settingsGroupSchemas, type SettingsGroup } from "./settings";
import { toMediaAsset, type MediaAsset } from "./media";
import { unwrap, type Db } from "./db";
import type { Json } from "@salora/database/types";

/**
 * Dashboard data functions. Every write validates its input with zod first and
 * returns the cache tags the public website must refresh.
 * Row level security in the database is the final authority on who may write.
 */

export type MutationResult<T = void> = { tags: string[]; data: T };

const slugSchema = z
  .string()
  .trim()
  .toLowerCase()
  .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Use lowercase letters, numbers and dashes");

/* ------------------------------------------------------------------ settings */

export async function getSettingsData(db: Db): Promise<Record<string, unknown>> {
  const { data, error } = await db.from("site_settings").select("data").eq("id", 1).maybeSingle();
  if (error) throw new Error(`Loading settings: ${error.message}`);
  return (data?.data as Record<string, unknown>) ?? {};
}

export async function saveSettingsGroup(db: Db, group: SettingsGroup, value: unknown): Promise<MutationResult> {
  if (!(group in SETTINGS_GROUPS)) throw new Error(`Unknown settings group "${group}"`);
  const parsed = settingsGroupSchemas[group].parse(value);
  const current = await getSettingsData(db);
  const next = { ...current, [group]: parsed };
  unwrap(await db.from("site_settings").upsert({ id: 1, data: next as NonNullable<Json> }).select("id").single(), "Saving settings");
  return { tags: [CACHE_TAGS.settings], data: undefined };
}

/* --------------------------------------------------------------------- pages */

export async function listPages(db: Db) {
  return unwrap(
    await db.from("pages").select("id, slug, title, is_published, updated_at, page_sections(count)").order("slug"),
    "Listing pages",
  );
}

export async function getPageForEdit(db: Db, id: string) {
  const page = unwrap(
    await db
      .from("pages")
      .select("*, page_sections(id, type, position, is_visible, data, updated_at)")
      .eq("id", id)
      .single(),
    "Loading page",
  );
  page.page_sections.sort((a, b) => a.position - b.position);
  return page;
}

const pageMetaSchema = z.object({
  slug: slugSchema,
  title: z.string().trim().min(1, "Title is required").max(120),
  seo_title: z.string().trim().max(80).nullable().default(null),
  seo_description: z.string().trim().max(300).nullable().default(null),
  og_image_id: z.uuid().nullable().default(null),
  is_published: z.boolean().default(false),
});

export async function createPage(db: Db, input: { slug: string; title: string }): Promise<MutationResult<{ id: string }>> {
  const value = pageMetaSchema.parse({ ...input, is_published: false });
  const row = unwrap(await db.from("pages").insert(value).select("id").single(), "Creating page");
  return { tags: [CACHE_TAGS.pages], data: row };
}

export async function updatePageMeta(db: Db, id: string, input: unknown): Promise<MutationResult> {
  const value = pageMetaSchema.parse(input);
  const before = unwrap(await db.from("pages").select("slug").eq("id", id).single(), "Loading page");
  unwrap(await db.from("pages").update(value).eq("id", id).select("id").single(), "Saving page");
  return { tags: [CACHE_TAGS.pages, CACHE_TAGS.page(before.slug), CACHE_TAGS.page(value.slug)], data: undefined };
}

export async function deletePage(db: Db, id: string): Promise<MutationResult> {
  const page = unwrap(await db.from("pages").select("slug").eq("id", id).single(), "Loading page");
  if (page.slug === "home") throw new Error("The home page cannot be deleted.");
  const { error } = await db.from("pages").delete().eq("id", id);
  if (error) throw new Error(`Deleting page: ${error.message}`);
  return { tags: [CACHE_TAGS.pages, CACHE_TAGS.page(page.slug)], data: undefined };
}

/* ------------------------------------------------------------------ sections */

async function pageTagsForSection(db: Db, sectionId: string) {
  const row = unwrap(
    await db.from("page_sections").select("page_id, pages(slug)").eq("id", sectionId).single(),
    "Loading section",
  );
  return { pageId: row.page_id, tags: [CACHE_TAGS.page(row.pages?.slug ?? "")] };
}

export async function addSection(db: Db, pageId: string, type: string): Promise<MutationResult<{ id: string }>> {
  if (!isSectionType(type)) throw new Error(`Unknown section type "${type}"`);
  const page = unwrap(await db.from("pages").select("slug, page_sections(position)").eq("id", pageId).single(), "Loading page");
  const position = Math.max(-1, ...page.page_sections.map((s) => s.position)) + 1;
  const row = unwrap(
    await db
      .from("page_sections")
      .insert({ page_id: pageId, type, position, data: emptyValue(SECTION_TYPES[type].fields) as never })
      .select("id")
      .single(),
    "Adding section",
  );
  return { tags: [CACHE_TAGS.page(page.slug)], data: row };
}

export async function updateSection(db: Db, sectionId: string, type: SectionType, data: unknown): Promise<MutationResult> {
  const value = sectionSchemas[type].parse(data);
  const { tags } = await pageTagsForSection(db, sectionId);
  unwrap(
    await db.from("page_sections").update({ data: value as never }).eq("id", sectionId).select("id").single(),
    "Saving section",
  );
  return { tags, data: undefined };
}

export async function setSectionVisible(db: Db, sectionId: string, isVisible: boolean): Promise<MutationResult> {
  const { tags } = await pageTagsForSection(db, sectionId);
  unwrap(await db.from("page_sections").update({ is_visible: isVisible }).eq("id", sectionId).select("id").single(), "Saving section");
  return { tags, data: undefined };
}

export async function moveSection(db: Db, sectionId: string, direction: "up" | "down"): Promise<MutationResult> {
  const { pageId, tags } = await pageTagsForSection(db, sectionId);
  const rows = unwrap(
    await db.from("page_sections").select("id, position").eq("page_id", pageId).order("position"),
    "Loading sections",
  );
  const index = rows.findIndex((r) => r.id === sectionId);
  const swapWith = direction === "up" ? index - 1 : index + 1;
  if (index < 0 || swapWith < 0 || swapWith >= rows.length) return { tags: [], data: undefined };
  const ordered = [...rows];
  [ordered[index], ordered[swapWith]] = [ordered[swapWith]!, ordered[index]!];
  for (const [position, row] of ordered.entries()) {
    const { error } = await db.from("page_sections").update({ position }).eq("id", row.id);
    if (error) throw new Error(`Reordering sections: ${error.message}`);
  }
  return { tags, data: undefined };
}

export async function deleteSection(db: Db, sectionId: string): Promise<MutationResult> {
  const { tags } = await pageTagsForSection(db, sectionId);
  const { error } = await db.from("page_sections").delete().eq("id", sectionId);
  if (error) throw new Error(`Deleting section: ${error.message}`);
  return { tags, data: undefined };
}

/* ------------------------------------------------------- options & prices */

export async function listOptionsForEdit(db: Db) {
  return unwrap(await db.from("calorie_options").select("*, plan_prices(*)").order("position"), "Loading options");
}

const optionSchema = z.object({
  slug: slugSchema,
  name: z.string().trim().min(1).max(40),
  tagline: z.string().trim().max(80),
  description: z.string().trim().max(400),
  goal: z.enum(["lose", "maintain", "gain"]),
  kcal_per_meal: z.number().int().min(200).max(2000),
  protein_g: z.number().int().min(0).max(200),
  daily_need_kcal: z.number().int().min(800).max(6000),
  position: z.number().int().min(0).max(100),
  is_active: z.boolean(),
  prices: z
    .array(
      z.object({
        days: z.number().int().min(1).max(60),
        label: z.string().trim().min(1).max(40),
        price_total: z.number().int().positive(),
        is_featured: z.boolean(),
      }),
    )
    .max(8),
});

export type OptionInput = z.input<typeof optionSchema>;

export async function saveOption(db: Db, id: string | null, input: unknown): Promise<MutationResult<{ id: string }>> {
  const { prices, ...option } = optionSchema.parse(input);
  const days = prices.map((p) => p.days);
  if (new Set(days).size !== days.length) throw new Error("Each plan length (days) can only appear once.");

  const row = id
    ? unwrap(await db.from("calorie_options").update(option).eq("id", id).select("id").single(), "Saving option")
    : unwrap(await db.from("calorie_options").insert(option).select("id").single(), "Creating option");

  const { error: delError } = await db.from("plan_prices").delete().eq("option_id", row.id).not("days", "in", `(${days.join(",") || 0})`);
  if (delError) throw new Error(`Saving prices: ${delError.message}`);
  if (prices.length) {
    const { error } = await db
      .from("plan_prices")
      .upsert(prices.map((p) => ({ ...p, option_id: row.id })), { onConflict: "option_id,days" });
    if (error) throw new Error(`Saving prices: ${error.message}`);
  }
  return { tags: [CACHE_TAGS.options, CACHE_TAGS.menu], data: row };
}

/* -------------------------------------------------------------------- dishes */

export async function listDishes(db: Db) {
  return unwrap(
    await db.from("dishes").select("id, slug, name, allergens, is_active, image_id, updated_at").order("name"),
    "Loading dishes",
  );
}

export async function getDishForEdit(db: Db, id: string) {
  return unwrap(await db.from("dishes").select("*, dish_nutrition(option_id, kcal, protein_g)").eq("id", id).single(), "Loading dish");
}

const dishSchema = z.object({
  slug: slugSchema,
  name: z.string().trim().min(1, "Name is required").max(120),
  description: z.string().trim().max(600),
  allergens: z.array(z.enum(["D", "E", "F", "G", "S", "Se", "Sh", "N"])).max(8),
  image_id: z.uuid().nullable(),
  is_active: z.boolean(),
  nutrition: z
    .array(
      z.object({
        option_id: z.uuid(),
        kcal: z.number().int().min(0).max(3000),
        protein_g: z.number().int().min(0).max(300),
      }),
    )
    .max(10),
});

export type DishInput = z.input<typeof dishSchema>;

export async function saveDish(db: Db, id: string | null, input: unknown): Promise<MutationResult<{ id: string }>> {
  const { nutrition, ...dish } = dishSchema.parse(input);
  const row = id
    ? unwrap(await db.from("dishes").update(dish).eq("id", id).select("id").single(), "Saving dish")
    : unwrap(await db.from("dishes").insert(dish).select("id").single(), "Creating dish");
  if (nutrition.length) {
    const { error } = await db
      .from("dish_nutrition")
      .upsert(nutrition.map((n) => ({ ...n, dish_id: row.id })), { onConflict: "dish_id,option_id" });
    if (error) throw new Error(`Saving nutrition: ${error.message}`);
  }
  return { tags: [CACHE_TAGS.menu], data: row };
}

export async function deleteDish(db: Db, id: string): Promise<MutationResult> {
  const { error } = await db.from("dishes").delete().eq("id", id);
  if (error) {
    if (error.code === "23503") throw new Error("This dish is on the menu. Replace it in the menu first.");
    throw new Error(`Deleting dish: ${error.message}`);
  }
  return { tags: [CACHE_TAGS.menu], data: undefined };
}

/* ---------------------------------------------------------------------- menu */

export async function getMenuSlots(db: Db) {
  return unwrap(await db.from("menu_slots").select("id, week, weekday, meal, dish_id").order("week").order("weekday"), "Loading menu");
}

const slotSchema = z.object({
  week: z.number().int().min(1).max(6),
  weekday: z.number().int().min(0).max(6),
  meal: z.enum(["lunch", "dinner"]),
  dish_id: z.uuid().nullable(),
});

export async function setMenuSlot(db: Db, input: unknown): Promise<MutationResult> {
  const { dish_id, ...slot } = slotSchema.parse(input);
  if (dish_id === null) {
    const { error } = await db.from("menu_slots").delete().match(slot);
    if (error) throw new Error(`Clearing menu slot: ${error.message}`);
  } else {
    const { error } = await db.from("menu_slots").upsert({ ...slot, dish_id }, { onConflict: "week,weekday,meal" });
    if (error) throw new Error(`Saving menu slot: ${error.message}`);
  }
  return { tags: [CACHE_TAGS.menu], data: undefined };
}

/* --------------------------------------------------------------------- media */

export async function listMedia(db: Db): Promise<(MediaAsset & { path: string; createdAt: string })[]> {
  const rows = unwrap(await db.from("media").select("*").order("created_at", { ascending: false }), "Loading media");
  return rows.map((row) => ({ ...toMediaAsset(row), path: row.path, createdAt: row.created_at }));
}

const mediaRecordSchema = z.object({
  kind: z.enum(["image", "video"]),
  path: z.string().min(1).max(400),
  alt: z.string().trim().max(300),
  mime_type: z.string().max(100).nullable(),
  width: z.number().int().positive().nullable(),
  height: z.number().int().positive().nullable(),
  size_bytes: z.number().int().nonnegative().nullable(),
});

/** Register a file already uploaded to the "media" storage bucket. */
export async function createMediaRecord(db: Db, input: unknown): Promise<MutationResult<{ id: string }>> {
  const value = mediaRecordSchema.parse(input);
  const row = unwrap(await db.from("media").insert(value).select("id").single(), "Saving media");
  return { tags: [CACHE_TAGS.media], data: row };
}

export async function updateMediaAlt(db: Db, id: string, alt: string): Promise<MutationResult> {
  const value = z.string().trim().max(300).parse(alt);
  unwrap(await db.from("media").update({ alt: value }).eq("id", id).select("id").single(), "Saving media");
  // Alt text appears wherever the item is used.
  return { tags: [CACHE_TAGS.media, CACHE_TAGS.pages, CACHE_TAGS.settings, CACHE_TAGS.menu], data: undefined };
}

export async function deleteMedia(db: Db, id: string): Promise<MutationResult> {
  const row = unwrap(await db.from("media").select("path, bucket").eq("id", id).single(), "Loading media");
  const { error: storageError } = await db.storage.from(row.bucket).remove([row.path]);
  if (storageError) throw new Error(`Deleting file: ${storageError.message}`);
  const { error } = await db.from("media").delete().eq("id", id);
  if (error) throw new Error(`Deleting media: ${error.message}`);
  return { tags: [CACHE_TAGS.media, CACHE_TAGS.pages, CACHE_TAGS.settings, CACHE_TAGS.menu], data: undefined };
}

/* ------------------------------------------------------------ delivery areas */

export async function listAreasForEdit(db: Db) {
  return unwrap(await db.from("delivery_areas").select("*").order("position"), "Loading areas");
}

const areaSchema = z.object({
  name: z.string().trim().min(1).max(80),
  route: z.string().trim().max(20),
  position: z.number().int().min(0).max(500),
  is_active: z.boolean(),
});

export async function saveArea(db: Db, id: string | null, input: unknown): Promise<MutationResult> {
  const value = areaSchema.parse(input);
  if (id) unwrap(await db.from("delivery_areas").update(value).eq("id", id).select("id").single(), "Saving area");
  else unwrap(await db.from("delivery_areas").insert(value).select("id").single(), "Creating area");
  return { tags: [CACHE_TAGS.areas], data: undefined };
}

export async function deleteArea(db: Db, id: string): Promise<MutationResult> {
  const { error } = await db.from("delivery_areas").delete().eq("id", id);
  if (error) throw new Error(`Deleting area: ${error.message}`);
  return { tags: [CACHE_TAGS.areas], data: undefined };
}

/* ------------------------------------------------------------------- profile */

export async function getStaffProfile(db: Db) {
  const { data: claims } = await db.auth.getClaims();
  const userId = claims?.claims?.sub;
  if (!userId) return null;
  const { data, error } = await db.from("profiles").select("id, full_name, role").eq("id", userId).maybeSingle();
  if (error) throw new Error(`Loading profile: ${error.message}`);
  return data ? { ...data, email: (claims?.claims?.email as string | undefined) ?? "" } : null;
}
