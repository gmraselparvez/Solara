// Shows the staff dashboard with SAMPLE data, without an online database.
// Run:  node scripts/dashboard-demo.mjs   then open http://localhost:54399/start
//
// It loads the real menu, prices and areas from supabase/seed.sql, adds made-up members,
// and answers the dashboard's database calls from memory. Nothing is saved: restarting resets it.
// Only reachable from this computer. Never use it for real customers.
import http from "node:http";
import { spawn } from "node:child_process";
import { randomUUID } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PORT = 54399;
const APP = "http://localhost:3001";
const now = () => new Date().toISOString();

/* ------------------------------------------------------------ tables from the seed file */

const DEFAULTS = {
  media: { bucket: "media", alt: "" },
  site_settings: {},
  pages: { is_published: false },
  page_sections: { position: 0, is_visible: true, data: {} },
  calorie_options: { is_active: true, tagline: "", description: "" },
  plan_prices: { is_featured: false },
  dishes: { description: "", allergens: [], image_id: null, is_active: true },
  dish_nutrition: {},
  menu_slots: {},
  delivery_areas: { is_active: true, route: "", position: 0 },
  profiles: {},
  subscriptions: {},
  subscription_days: {},
  kitchen_progress: {},
};
const db = Object.fromEntries(Object.keys(DEFAULTS).map((t) => [t, []]));
const KEYS = { menu_slots: ["week", "weekday", "meal"], dish_nutrition: ["dish_id", "option_id"], plan_prices: ["option_id", "days"], kitchen_progress: ["service_date", "meal"], dishes: ["slug"] };
const add = (t, row) => {
  const full = { id: randomUUID(), created_at: now(), updated_at: now(), ...structuredClone(DEFAULTS[t]), ...row };
  db[t].push(full);
  return full;
};

function parseTuple(sql, i) {
  // Reads "a, 'b', (select id from public.t where slug = 'x')" until the closing bracket or the end.
  const out = [];
  for (;;) {
    while (/[\s,]/.test(sql[i] ?? "")) i++;
    if (i >= sql.length || sql[i] === ")" || sql[i] === ";") return [out, i + 1];
    let value;
    if (sql[i] === "'") {
      let s = "";
      for (i++; ; i++) {
        if (sql[i] === "'" && sql[i + 1] === "'") s += sql[i++];
        else if (sql[i] === "'") break;
        else s += sql[i];
      }
      i++;
      value = s;
    } else if (sql[i] === "(") {
      const m = /^\(select id from public\.(\w+) where slug = '([^']+)'\)/.exec(sql.slice(i));
      if (!m) throw new Error(`Seed: cannot read ${sql.slice(i, i + 80)}`);
      value = db[m[1]].find((r) => r.slug === m[2])?.id ?? null;
      i += m[0].length;
    } else {
      const m = /^[^\s,);]+/.exec(sql.slice(i))[0];
      i += m.length;
      if (/^(on|where|from)$/i.test(m)) return [out, sql.length];
      // "insert ... select <dish>, id, 447, 35 from public.calorie_options where slug = 'lean'"
      const from = m === "id" && /from public\.(\w+) where slug = '([^']+)' on conflict/.exec(sql);
      if (from) value = db[from[1]].find((r) => r.slug === from[2]).id;
      else value = m === "null" ? null : m === "true" ? true : m === "false" ? false : Number(m);
    }
    const cast = /^::[\w.[\]]+/.exec(sql.slice(i));
    if (cast) i += cast[0].length;
    out.push(value);
  }
}

for (const line of readFileSync(path.join(root, "supabase/seed.sql"), "utf8").split("\n")) {
  const m = /^insert into public\.(\w+) \(([^)]+)\) (values|select)\s+/.exec(line);
  if (!m || !db[m[1]]) continue;
  const cols = m[2].split(",").map((c) => c.trim());
  let i = m[0].length;
  do {
    if (m[3] === "values") {
      i = line.indexOf("(", i) + 1;
    }
    const [vals, next] = parseTuple(line, i);
    i = next;
    const row = Object.fromEntries(cols.map((c, k) => [c, vals[k]]));
    if (typeof row.data === "string") row.data = JSON.parse(row.data);
    if (typeof row.allergens === "string") row.allergens = row.allergens.replace(/[{}"]/g, "").split(",").filter(Boolean);
    const key = KEYS[m[1]];
    if (!key || !db[m[1]].some((r) => key.every((k) => r[k] === row[k]))) add(m[1], row);
  } while (m[3] === "values" && line.slice(i).trimStart().startsWith(","));
}

/* ------------------------------------------------------------ made-up members */

const owner = add("profiles", { full_name: "Demo Owner", role: "owner", phone: "" });
add("profiles", { full_name: "Demo Editor", role: "editor", phone: "" });

const day = (iso, n) => new Date(Date.parse(`${iso}T00:00:00Z`) + n * 864e5).toISOString().slice(0, 10);
const isSaturday = (iso) => new Date(`${iso}T00:00:00Z`).getUTCDay() === 6;
const today = new Date(Date.now() + 6 * 36e5).toISOString().slice(0, 10);
const option = (slug) => db.calorie_options.find((o) => o.slug === slug);

function member(n, name, slug, days, startOffset, extra = {}) {
  const opt = option(slug);
  const price = db.plan_prices.find((p) => p.option_id === opt.id && p.days === days).price_total;
  const area = db.delivery_areas[(n * 5) % db.delivery_areas.length];
  let start = day(today, startOffset);
  if (isSaturday(start)) start = day(start, 1);
  const created = `${day(start, -2)}T09:${String(10 + n).padStart(2, "0")}:00.000Z`;
  const { createdToday, ...fields } = extra;
  const status = fields.status ?? "active";
  const sub = add("subscriptions", {
    code: `DEMO${String(n).padStart(2, "0")}`, customer_id: randomUUID(), option_id: opt.id, plan_days: days, price_total: price,
    cash_due: 0, cash_received_at: null, basmati: false, start_date: start, status, payment_method: n % 3 ? "bkash" : "nagad",
    transaction_id: `SAMPLE${1000 + n}`, customer_name: `${name} (sample)`, phone: `01000-0000${String(n).padStart(2, "0")}`,
    address: `Sample address ${n}`, area_id: area.id, allergies: [], protein_preference: n % 2 ? "paneer" : "tofu", notes: "",
    paid_at: status === "pending_payment" ? null : created, created_at: createdToday ? now() : created, ...fields,
  });
  if (status !== "pending_payment") makeDays(sub);
}
function makeDays(sub) {
  for (let d = sub.start_date, left = sub.plan_days; left > 0; d = day(d, 1)) {
    if (isSaturday(d)) continue;
    add("subscription_days", { subscription_id: sub.id, delivery_date: d, status: d < today ? "delivered" : "scheduled" });
    left--;
  }
}

member(1, "Nadia", "lean", 21, -6);
member(2, "Farhan", "build", 21, -9, { basmati: true });
member(3, "Tania", "cut", 21, -3, { allergies: ["Sh"], notes: "Call at the gate" });
member(4, "Imran", "balance", 7, -2);
member(5, "Sadia", "lean", 7, -1, { allergies: ["D", "N"] });
member(6, "Rafi", "build", 21, -4);
member(7, "Mitu", "cut", 7, -1);
member(8, "Arif", "balance", 21, -11, { notes: "Leave with reception" });
member(9, "Lamia", "cut", 21, -5, { basmati: true });
member(10, "Shuvo", "balance", 3, 0, { cash_due: 1605 });
member(11, "Nabila", "lean", 3, 0, { cash_due: 1260, allergies: ["G"] });
member(12, "Tanvir", "cut", 21, -2);
member(13, "Oishi", "balance", 7, 2, { status: "pending_payment", createdToday: true });
member(14, "Zahid", "build", 21, 2, { status: "pending_payment", createdToday: true });
member(15, "Priya", "lean", 3, 3, { status: "pending_payment", createdToday: true, cash_due: 1260 });
member(16, "Hasan", "cut", 7, -20, { status: "completed" });
member(17, "Maliha", "balance", 7, -24, { status: "completed" });
add("kitchen_progress", { service_date: today, meal: "lunch", stage: "cooking" });

/* ------------------------------------------------------------ the few database calls it uses */

const ONE = { // table -> related table -> column holding the id
  subscriptions: { calorie_options: "option_id", delivery_areas: "area_id" },
  subscription_days: { subscriptions: "subscription_id" },
  page_sections: { pages: "page_id" },
  plan_prices: { calorie_options: "option_id" },
  dish_nutrition: { dishes: "dish_id", calorie_options: "option_id" },
  menu_slots: { dishes: "dish_id" },
};
const split = (s) => {
  const parts = [];
  let depth = 0, cur = "";
  for (const c of s) {
    if (c === "," && !depth) { parts.push(cur); cur = ""; continue; }
    if (c === "(") depth++;
    if (c === ")") depth--;
    cur += c;
  }
  return [...parts, cur].map((p) => p.trim()).filter(Boolean);
};
function project(table, row, select) {
  const out = {};
  for (const part of split(select || "*")) {
    if (part === "*") { Object.assign(out, row); continue; }
    const m = /^(?:(\w+):)?(\w+)(?:!\w+)*\((.*)\)$/s.exec(part);
    if (!m) { out[part] = row[part] ?? null; continue; }
    const [, alias, rel, inner] = m;
    const fk = ONE[table]?.[rel];
    if (fk) {
      const target = db[rel].find((r) => r.id === row[fk]);
      out[alias ?? rel] = target ? project(rel, target, inner) : null;
    } else {
      const back = ONE[rel][table];
      const many = db[rel].filter((r) => r[back] === row.id);
      out[alias ?? rel] = inner === "count" ? [{ count: many.length }] : many.map((r) => project(rel, r, inner));
    }
  }
  return out;
}
function matches(table, row, params) {
  for (const [key, raw] of params) {
    if (["select", "order", "limit", "offset", "on_conflict", "columns"].includes(key)) continue;
    const not = raw.startsWith("not.");
    const [, op, val] = /^(\w+)\.(.*)$/s.exec(not ? raw.slice(4) : raw);
    let target = row, col = key;
    if (key.includes(".")) {
      const [rel, c] = key.split(".");
      target = db[rel].find((r) => r.id === row[ONE[table][rel]]) ?? {};
      col = c;
    }
    const v = target[col];
    let ok;
    if (op === "eq") ok = String(v) === val;
    else if (op === "is") ok = String(v ?? null) === val;
    else if (op === "in") ok = val.slice(1, -1).split(",").map((x) => x.replace(/^"|"$/g, "")).includes(String(v));
    else throw new Error(`Demo database: filter ${op} is not supported`);
    if (ok === not) return false;
  }
  return true;
}
const find = (id) => db.subscriptions.find((s) => s.id === id);
const RPC = {
  confirm_payment: ({ p_subscription_id }) => { const s = find(p_subscription_id); s.status = "active"; s.paid_at = now(); makeDays(s); },
  cancel_subscription: ({ p_subscription_id }) => { find(p_subscription_id).status = "cancelled"; },
  set_cash_received: ({ p_subscription_id, p_received }) => { find(p_subscription_id).cash_received_at = p_received ? now() : null; },
};

const b64 = (v) => Buffer.from(typeof v === "string" ? v : JSON.stringify(v)).toString("base64url");
const expires = Math.floor(Date.now() / 1000) + 30 * 86400;
const user = { id: owner.id, aud: "authenticated", role: "authenticated", email: "demo@example.com", app_metadata: {}, user_metadata: {}, created_at: now() };
const token = `${b64({ alg: "HS256", typ: "JWT" })}.${b64({ sub: owner.id, email: user.email, role: "authenticated", aud: "authenticated", exp: expires, iat: expires - 30 * 86400 })}.${b64("demo")}`;
const session = { access_token: token, refresh_token: "demo", token_type: "bearer", expires_in: 30 * 86400, expires_at: expires, user };

const MEDIA = ["supabase/seed-media", "apps/astro/public/media"];
const TYPES = { ".jpg": "image/jpeg", ".png": "image/png", ".webp": "image/webp", ".mp4": "video/mp4" };

http
  .createServer(async (req, res) => {
    const url = new URL(req.url, `http://localhost:${PORT}`);
    const send = (status, body, headers = {}) => {
      res.writeHead(status, { "content-type": "application/json", "access-control-allow-origin": APP, "access-control-allow-headers": "*", ...headers });
      res.end(body === undefined ? undefined : JSON.stringify(body));
    };
    try {
      if (req.method === "OPTIONS") return send(204);
      if (url.pathname === "/start") {
        // Cookies on localhost are shared between ports, so this opens the dashboard already signed in.
        return send(302, undefined, { "set-cookie": `sb-localhost-auth-token=base64-${b64(session)}; Path=/; SameSite=Lax; Max-Age=${30 * 86400}`, location: `${APP}/kitchen` });
      }
      if (url.pathname === "/auth/v1/user") return send(200, user);
      if (url.pathname === "/auth/v1/logout") return send(204);
      if (url.pathname.startsWith("/auth/")) return send(400, { msg: "The demo signs in at /start" });
      if (url.pathname.startsWith("/storage/v1/object/public/media/")) {
        const file = path.basename(decodeURIComponent(url.pathname));
        const found = MEDIA.map((d) => path.join(root, d, file)).find(existsSync);
        if (!found) return send(404, { message: "Not found" });
        res.writeHead(200, { "content-type": TYPES[path.extname(file)] ?? "application/octet-stream" });
        return res.end(readFileSync(found));
      }
      let text = "";
      for await (const chunk of req) text += chunk;
      const body = text ? JSON.parse(text) : undefined;
      const name = url.pathname.replace("/rest/v1/", "");
      if (name.startsWith("rpc/")) {
        const fn = RPC[name.slice(4)];
        if (!fn) return send(400, { message: "Not available in the demo" });
        fn(body);
        return send(204);
      }
      if (!db[name]) return send(404, { message: `No table ${name}` });
      const params = [...url.searchParams];
      const select = url.searchParams.get("select");
      let rows;
      if (req.method === "POST") {
        const upsert = /merge-duplicates/.test(req.headers.prefer ?? "");
        const key = url.searchParams.get("on_conflict")?.split(",") ?? KEYS[name] ?? ["id"];
        rows = [body].flat().map((r) => {
          const old = upsert && db[name].find((x) => key.every((k) => String(x[k]) === String(r[k])));
          return old ? Object.assign(old, r, { updated_at: now() }) : add(name, r);
        });
      } else {
        rows = db[name].filter((r) => matches(name, r, params));
        if (req.method === "PATCH") rows.forEach((r) => Object.assign(r, body, { updated_at: now() }));
        if (req.method === "DELETE") db[name] = db[name].filter((r) => !rows.includes(r));
      }
      const order = (url.searchParams.get("order") ?? "").split(",").filter(Boolean).map((o) => o.split("."));
      rows = [...rows].sort((a, b) => {
        for (const [col, dir] of order) {
          if (a[col] === b[col]) continue;
          return (a[col] > b[col] ? 1 : -1) * (dir === "desc" ? -1 : 1);
        }
        return 0;
      });
      const total = rows.length;
      const limit = Number(url.searchParams.get("limit"));
      if (limit) rows = rows.slice(0, limit);
      const range = { "content-range": `${total ? `0-${total - 1}` : "*"}/${total}` };
      if (req.method === "HEAD") return send(200, undefined, range);
      if (req.method !== "GET" && !/return=representation/.test(req.headers.prefer ?? "")) return send(204);
      const data = rows.map((r) => project(name, r, select));
      if (/vnd\.pgrst\.object/.test(req.headers.accept ?? "")) {
        return data.length === 1 ? send(200, data[0]) : send(406, { code: "PGRST116", message: "No single row", details: `The result contains ${data.length} rows` });
      }
      send(200, data, range);
    } catch (error) {
      console.error(req.method, req.url, error);
      send(500, { message: String(error.message ?? error) });
    }
  })
  .listen(PORT, "localhost", () => console.log(`Sample data ready. Open http://localhost:${PORT}/start`));

const app = spawn("pnpm", ["--dir", path.join(root, "apps/admin"), "dev"], {
  stdio: "inherit",
  env: { ...process.env, NEXT_PUBLIC_SUPABASE_URL: `http://localhost:${PORT}`, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "demo", WEB_URL: "", REVALIDATE_SECRET: "" },
});
app.on("exit", (code) => process.exit(code ?? 0));
for (const signal of ["SIGINT", "SIGTERM"]) process.on(signal, () => app.kill(signal));
