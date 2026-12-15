"use server";

import { redirect } from "next/navigation";
import * as cms from "@salora/cms/mutations";
import type { SectionType } from "@salora/cms/sections";
import type { SettingsGroup } from "@salora/cms/settings";
import { runMutation } from "@/lib/action";

/* settings */
export async function saveSettingsAction(group: SettingsGroup, value: unknown) {
  return runMutation((db) => cms.saveSettingsGroup(db, group, value), "/settings");
}

/* pages */
export async function createPageAction(input: { slug: string; title: string }) {
  const result = await runMutation((db) => cms.createPage(db, input), "/pages");
  if (result.ok) redirect(`/pages/${result.data.id}`);
  return result;
}
export async function updatePageMetaAction(id: string, input: unknown) {
  return runMutation((db) => cms.updatePageMeta(db, id, input), ["/pages", `/pages/${id}`]);
}
export async function deletePageAction(id: string) {
  const result = await runMutation((db) => cms.deletePage(db, id), "/pages");
  if (result.ok) redirect("/pages");
  return result;
}

/* sections */
export async function addSectionAction(pageId: string, type: string) {
  return runMutation((db) => cms.addSection(db, pageId, type), `/pages/${pageId}`);
}
export async function updateSectionAction(pageId: string, sectionId: string, type: SectionType, data: unknown) {
  return runMutation((db) => cms.updateSection(db, sectionId, type, data), `/pages/${pageId}`);
}
export async function setSectionVisibleAction(pageId: string, sectionId: string, visible: boolean) {
  return runMutation((db) => cms.setSectionVisible(db, sectionId, visible), `/pages/${pageId}`);
}
export async function moveSectionAction(pageId: string, sectionId: string, direction: "up" | "down") {
  return runMutation((db) => cms.moveSection(db, sectionId, direction), `/pages/${pageId}`);
}
export async function deleteSectionAction(pageId: string, sectionId: string) {
  return runMutation((db) => cms.deleteSection(db, sectionId), `/pages/${pageId}`);
}

/* plans */
export async function saveOptionAction(id: string | null, input: unknown) {
  return runMutation((db) => cms.saveOption(db, id, input), "/plans");
}

/* dishes & menu */
export async function saveDishAction(id: string | null, input: unknown) {
  const result = await runMutation((db) => cms.saveDish(db, id, input), ["/dishes", "/menu"]);
  if (result.ok && !id) redirect(`/dishes/${result.data.id}`);
  return result;
}
export async function deleteDishAction(id: string) {
  const result = await runMutation((db) => cms.deleteDish(db, id), ["/dishes", "/menu"]);
  if (result.ok) redirect("/dishes");
  return result;
}
export async function setMenuSlotAction(input: { week: number; weekday: number; meal: "lunch" | "dinner"; dish_id: string | null }) {
  return runMutation((db) => cms.setMenuSlot(db, input), "/menu");
}

/* media */
export async function createMediaAction(input: unknown) {
  return runMutation((db) => cms.createMediaRecord(db, input), "/media");
}
export async function updateMediaAltAction(id: string, alt: string) {
  return runMutation((db) => cms.updateMediaAlt(db, id, alt), "/media");
}
export async function deleteMediaAction(id: string) {
  return runMutation((db) => cms.deleteMedia(db, id), "/media");
}

/* delivery areas */
export async function saveAreaAction(id: string | null, input: unknown) {
  return runMutation((db) => cms.saveArea(db, id, input), "/areas");
}
export async function deleteAreaAction(id: string) {
  return runMutation((db) => cms.deleteArea(db, id), "/areas");
}
