import { publicMediaUrl } from "@salora/database/media";
import type { Tables } from "@salora/database/types";
import type { Db } from "./db";

export interface MediaAsset {
  id: string;
  kind: "image" | "video";
  url: string;
  alt: string;
  width: number | null;
  height: number | null;
}

export type MediaMap = Record<string, MediaAsset>;

export function toMediaAsset(row: Tables<"media">): MediaAsset {
  return {
    id: row.id,
    kind: row.kind === "video" ? "video" : "image",
    url: publicMediaUrl(row.path, row.bucket),
    alt: row.alt,
    width: row.width,
    height: row.height,
  };
}

/** Load many media items in one query, keyed by id. */
export async function getMediaMap(db: Db, ids: Iterable<string>): Promise<MediaMap> {
  const unique = [...new Set(ids)].filter(Boolean);
  if (unique.length === 0) return {};
  const { data, error } = await db.from("media").select("*").in("id", unique);
  if (error) throw new Error(`Loading media: ${error.message}`);
  return Object.fromEntries((data ?? []).map((row) => [row.id, toMediaAsset(row)]));
}
