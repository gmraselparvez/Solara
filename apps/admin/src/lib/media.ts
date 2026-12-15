import "server-only";
import { listMedia } from "@salora/cms/mutations";
import type { Db } from "@salora/cms/db";
import type { MediaItem } from "@/components/media/media-picker";

/** Media library items in the shape the pickers need. */
export async function loadMediaItems(db: Db): Promise<MediaItem[]> {
  const rows = await listMedia(db);
  return rows.map(({ id, kind, url, alt }) => ({ id, kind, url, alt }));
}
