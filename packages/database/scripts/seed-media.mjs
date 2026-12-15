// Uploads the files in supabase/seed-media to the "media" storage bucket of the
// LOCAL Supabase stack, at the paths referenced by supabase/seed.sql.
// Usage (from repo root): pnpm db:seed-media
// Needs SUPABASE_URL and SUPABASE_SECRET_KEY (from `supabase status -o env`).
import { readFile, readdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createClient } from "@supabase/supabase-js";

const url = process.env.SUPABASE_URL ?? process.env.API_URL;
const key = process.env.SUPABASE_SECRET_KEY ?? process.env.SECRET_KEY ?? process.env.SERVICE_ROLE_KEY;
if (!url || !key) {
  console.error("Set SUPABASE_URL and SUPABASE_SECRET_KEY (see `supabase status -o env`).");
  process.exit(1);
}
if (!/^https?:\/\/(127\.0\.0\.1|localhost)/.test(url)) {
  console.error(`Refusing to seed a non-local project (${url}).`);
  process.exit(1);
}

const dir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../supabase/seed-media");
const types = { ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png", ".webp": "image/webp", ".mp4": "video/mp4" };
const supabase = createClient(url, key, { auth: { persistSession: false } });

for (const file of await readdir(dir)) {
  const contentType = types[path.extname(file).toLowerCase()];
  if (!contentType) continue;
  const { error } = await supabase.storage
    .from("media")
    .upload(`seed/${file}`, await readFile(path.join(dir, file)), { contentType, upsert: true });
  console.log(error ? `✗ ${file}: ${error.message}` : `✓ seed/${file}`);
}
