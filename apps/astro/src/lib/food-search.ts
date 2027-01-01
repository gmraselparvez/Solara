import { FOODS } from "../data/foods";

export interface FoundFood {
  name: string;
  group: string;
  /** Per 100 g: kcal, protein, carbs, fat */
  per100: [number, number, number, number];
  serving: number;
}
type Entry = FoundFood & { terms: string[]; own: boolean };
type Row = [string, number, number, number, number, number, string];

/** Bangla words (and common spellings) people type, and the words used in the food list */
const WORDS: Record<string, string> = {
  biriyani: "biryani", biriani: "biryani", briyani: "biryani", birani: "biryani", kacchi: "biryani meat", tehari: "biryani meat",
  khichuri: "rice lentils", khichdi: "rice lentils", polao: "rice pilaf", pulao: "rice pilaf", bhat: "rice", vat: "rice",
  murgi: "chicken", morog: "chicken", gorur: "beef", goru: "beef", khashi: "goat", khasi: "goat", mutton: "goat",
  mach: "fish", maach: "fish", chingri: "shrimp", prawn: "shrimp", prawns: "shrimp",
  dim: "egg", daal: "dal", alu: "potato", aloo: "potato", begun: "eggplant", brinjal: "eggplant", bhindi: "okra", dherosh: "okra",
  shobji: "vegetable", sobji: "vegetable", sabji: "vegetable", torkari: "curry", tarkari: "curry",
  singara: "samosa", shingara: "samosa", somosa: "samosa", piyaju: "pakora", peyaju: "pakora", luchi: "puri",
  cha: "tea", chai: "tea", dudh: "milk", doi: "yogurt", ponir: "paneer", makhon: "butter", chini: "sugar", modhu: "honey",
  kola: "banana", aam: "mango", peyara: "guava", komola: "orange", tormuj: "watermelon", angur: "grapes", khejur: "date", narikel: "coconut",
  chips: "chips", coke: "cola", noodles: "noodles", laddu: "ladoo", borfi: "burfi",
};
const split = (s: string) => s.toLowerCase().split(/[^a-z0-9%]+/).filter(Boolean);

const own: Entry[] = FOODS.map((f) => ({
  name: f.name, group: f.group, per100: f.per100, serving: f.serving, terms: split(`${f.name} ${f.also ?? ""}`), own: true,
}));
let all = own;
let loading: Promise<void> | null = null;

/** The large USDA list is only fetched once someone starts to use the search */
export function loadFoods(): Promise<void> {
  loading ??= import("../data/foods-usda.json").then(
    (m) => {
      const known = new Set(own.map((f) => f.name.toLowerCase()));
      const rows = m.default as unknown as Row[];
      all = own.concat(
        rows
          .filter((r) => !known.has(r[0].toLowerCase()))
          .map(([name, kcal, p, c, f, serving, group]) => ({ name, group, per100: [kcal, p, c, f], serving, terms: split(name), own: false })),
      );
    },
    () => {
      loading = null; // offline: our own list still works, and the next try loads again
    },
  );
  return loading;
}

const singular = (w: string) => (w.length > 3 && w.endsWith("s") ? w.slice(0, -1) : w);
function match(words: string[]): Entry[] {
  const scored: [number, Entry][] = [];
  for (const food of all) {
    let score = food.own ? -6 : 0;
    let ok = true;
    for (const w of words) {
      const at = food.terms.findIndex((t) => t.startsWith(w));
      if (at < 0) {
        ok = false;
        break;
      }
      // Earlier and whole-word matches first
      score += Math.min(at, 6) * 2 + (singular(food.terms[at]!) === w ? 0 : 4);
    }
    if (ok) scored.push([score + food.terms.length, food]);
  }
  return scored.sort((a, b) => a[0] - b[0]).map((s) => s[1]);
}

/** Everyday one-word searches whose plain answer should come first */
const USUAL: Record<string, string> = {
  tea: "Tea, hot, with milk", egg: "Egg, boiled", pizza: "Pizza, cheese, from restaurant or fast food",
  burger: "Hamburger", hamburger: "Hamburger", salad: "Lettuce, salad with assorted vegetables including tomatoes and/or carrots, no dressing",
  milk: "Whole milk", chocolate: "Chocolate candy", noodle: "Noodles, cooked", juice: "Orange juice, 100%",
  fish: "Fish", beef: "Beef, stewed", potato: "Potato, boiled", chip: "Potato chips", yogurt: "Yogurt, plain", bread: "White bread",
  cake: "Cake or cupcake", "milk tea": "Tea, hot, with milk", "tea milk": "Tea, hot, with milk", "black tea": "Tea, hot, leaf, black", "green tea": "Tea, hot, leaf, green",
};

export function findFoods(query: string, limit = 30): FoundFood[] {
  const typed = split(query);
  if (!typed.length) return own;
  const plain = typed.map(singular);
  const translated = typed.flatMap((w) => split(WORDS[w] ?? WORDS[singular(w)] ?? w)).map(singular);
  const isBangla = translated.join() !== plain.join();
  const usual = all.find((f) => f.name === USUAL[translated.join(" ")]);
  // A known Bangla word means that food first, then anything spelled like it
  const found = isBangla ? [...match(translated), ...match(plain)] : match(plain);
  return [...new Set(usual ? [usual, ...found] : found)].slice(0, limit);
}
export const ownFood = (name: string): FoundFood => own.find((f) => f.name === name)!;
