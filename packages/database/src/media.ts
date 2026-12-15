import { supabaseEnv } from "./env";

/** Public URL of a file in a public Storage bucket. */
export function publicMediaUrl(path: string, bucket = "media"): string {
  const { url } = supabaseEnv();
  const encoded = path.split("/").map(encodeURIComponent).join("/");
  return `${url}/storage/v1/object/public/${bucket}/${encoded}`;
}
