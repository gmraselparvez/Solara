/**
 * Calories and macros per 100 g, as eaten (cooked where it says so).
 * Sources: USDA FoodData Central, SR Legacy ("usda:" ids) and Health Canada,
 * Canadian Nutrient File ("cnf:" ids). Do not edit a number without checking its source.
 */
export type FoodGroup = "grain" | "protein" | "legume" | "veg" | "fruit" | "dairy" | "fat" | "sweet";

export interface Food {
  id: string;
  name: string;
  /** Extra words people may type */
  also?: string;
  group: FoodGroup;
  /** Per 100 g: kcal, protein g, carbs g, fat g */
  per100: [number, number, number, number];
  /** A sensible starting weight in grams */
  serving: number;
}

const f = (
  id: string,
  name: string,
  group: FoodGroup,
  per100: Food["per100"],
  serving: number,
  also?: string,
): Food => ({ id, name, group, per100, serving, also });

export const FOODS: Food[] = [
  f("usda:168878", "White rice, cooked", "grain", [130, 2.69, 28.2, 0.28], 150, "bhat chal basmati"),
  f("usda:169704", "Brown rice, cooked", "grain", [123, 2.74, 25.6, 0.97], 150, "bhat lal chal"),
  f("cnf:7253", "Roti, plain", "grain", [297, 11.25, 46.36, 7.45], 40, "chapati ruti bread"),
  f("cnf:7250", "Roti, whole wheat", "grain", [299, 7.85, 46.13, 9.2], 40, "chapati ruti atta bread"),
  f("cnf:7251", "Paratha", "grain", [326, 6.36, 45.35, 13.2], 80, "porota bread"),
  f("cnf:6606", "Naan", "grain", [291, 9.62, 50.43, 5.65], 90, "nan bread"),
  f("cnf:4066", "White bread", "grain", [261, 9.14, 49.21, 2.66], 30, "pauruti slice toast"),
  f("cnf:4067", "Whole wheat bread", "grain", [257, 10.7, 45.64, 3.03], 30, "brown pauruti slice toast"),
  f("cnf:4517", "Whole wheat pasta, cooked", "grain", [124, 5.33, 26.54, 0.54], 150, "spaghetti fettuccine"),
  f("usda:169732", "Egg noodles, cooked", "grain", [138, 4.54, 25.2, 2.07], 150, "chowmein"),
  f("cnf:1465", "Oats, cooked with water", "grain", [83, 2.85, 14.33, 1.54], 200, "porridge oatmeal"),
  f("cnf:6751", "Samosa, vegetable", "grain", [301, 5.33, 30.38, 17.87], 60, "shingara singara snack"),

  f("usda:171477", "Chicken breast, roasted", "protein", [165, 31, 0, 3.57], 120, "murgi grilled"),
  f("usda:172388", "Chicken thigh, roasted", "protein", [179, 24.8, 0, 8.15], 120, "murgi leg grilled"),
  f("usda:171205", "Beef, stewed", "protein", [194, 32.5, 0, 7.14], 120, "goru gorur mangsho bhuna"),
  f("usda:171799", "Beef mince, cooked", "protein", [272, 27, 0, 17.4], 100, "keema kima ground goru"),
  f("usda:175304", "Goat, roasted", "protein", [143, 27.1, 0, 3.03], 120, "mutton khasi mangsho"),
  f("usda:172411", "Duck, roasted", "protein", [201, 23.5, 0, 11.2], 120, "hash haser mangsho"),
  f("cnf:2992", "Carp, baked", "protein", [162, 22.86, 0, 7.17], 100, "fish mach maach"),
  f("cnf:5967", "Tilapia, baked", "protein", [129, 26.15, 0, 2.65], 100, "fish mach maach telapia"),
  f("cnf:3212", "Prawns, boiled", "protein", [119, 22.78, 1.52, 1.7], 100, "shrimp chingri"),
  f("usda:173424", "Egg, boiled", "protein", [155, 12.6, 1.12, 10.6], 50, "dim siddho"),
  f("usda:173423", "Egg, fried", "protein", [196, 13.6, 0.83, 14.8], 50, "dim bhaji"),
  f("usda:172185", "Omelette", "protein", [154, 10.6, 0.64, 11.7], 100, "dim egg omelet mamlet"),
  f("cnf:3418", "Tofu, firm", "protein", [76, 8.08, 1.88, 4.78], 100, "soya bean curd"),

  f("usda:172421", "Lentils, boiled", "legume", [116, 9.02, 20.1, 0.38], 150, "dal daal masoor"),
  f("usda:174257", "Mung beans, boiled", "legume", [105, 7.02, 19.2, 0.38], 150, "moong mug dal daal"),
  f("usda:172429", "Split peas, boiled", "legume", [118, 8.34, 21.1, 0.39], 150, "motor dal daal"),
  f("usda:173757", "Chickpeas, boiled", "legume", [164, 8.86, 27.4, 2.59], 100, "chola chana boot garbanzo"),
  f("usda:173740", "Kidney beans, boiled", "legume", [127, 8.67, 22.8, 0.5], 100, "rajma"),

  f("cnf:2422", "Potato, boiled", "veg", [86, 1.71, 20.01, 0.1], 120, "alu aloo"),
  f("cnf:2242", "Sweet potato, boiled", "veg", [77, 1.37, 17.72, 0.14], 120, "mishti alu"),
  f("usda:169967", "Broccoli, boiled", "veg", [35, 2.38, 7.18, 0.41], 100),
  f("usda:170397", "Cauliflower, boiled", "veg", [23, 1.84, 4.11, 0.45], 100, "fulkopi phulkopi"),
  f("usda:169976", "Cabbage, boiled", "veg", [23, 1.27, 5.51, 0.06], 100, "badhakopi bandhakopi"),
  f("usda:170394", "Carrots, boiled", "veg", [35, 0.76, 8.22, 0.18], 80, "gajor"),
  f("usda:169141", "Green beans, boiled", "veg", [35, 1.89, 7.88, 0.28], 100, "borboti"),
  f("cnf:2214", "Spinach, boiled", "veg", [23, 2.97, 3.75, 0.26], 100, "palong shak"),
  f("cnf:2363", "Cucumber, raw", "veg", [16, 0.65, 3.63, 0.11], 80, "shosha salad"),
  f("cnf:2460", "Tomato, raw", "veg", [18, 0.88, 3.89, 0.2], 80, "salad"),

  f("cnf:1704", "Banana", "fruit", [89, 1.09, 22.84, 0.33], 100, "kola"),
  f("cnf:1603", "Mango", "fruit", [60, 0.82, 14.98, 0.38], 150, "aam"),
  f("cnf:1696", "Apple", "fruit", [52, 0.26, 13.81, 0.17], 150, "apel"),
  f("cnf:1578", "Guava", "fruit", [68, 2.55, 14.32, 0.95], 100, "peyara"),
  f("cnf:1628", "Papaya", "fruit", [43, 0.47, 10.82, 0.26], 150, "pepe"),
  f("cnf:1722", "Orange", "fruit", [47, 0.94, 11.75, 0.12], 130, "komola malta"),
  f("cnf:1691", "Watermelon", "fruit", [30, 0.61, 7.55, 0.15], 200, "tormuj"),

  f("cnf:113", "Whole milk", "dairy", [61, 3.15, 4.8, 3.25], 250, "dudh"),
  f("cnf:6961", "Yogurt, plain", "dairy", [50, 4.6, 3.4, 1.98], 150, "doi tok curd"),

  f("cnf:419", "Soybean oil", "fat", [885, 0, 0, 100], 10, "tel cooking"),
  f("cnf:452", "Mustard oil", "fat", [885, 0, 0, 100], 10, "shorisha tel sorisha"),
  f("cnf:422", "Olive oil", "fat", [885, 0, 0, 100], 10, "tel"),
  f("cnf:118", "Butter", "fat", [717, 0.85, 0.06, 81.11], 10, "makhon"),
  f("cnf:17", "Ghee", "fat", [876, 0.28, 0, 99.48], 10, "butter oil"),
  f("cnf:3396", "Peanuts", "fat", [568, 25.8, 16.13, 49.24], 30, "badam china nuts"),
  f("cnf:2534", "Almonds", "fat", [579, 21.15, 21.55, 49.93], 30, "kath badam nuts"),

  f("cnf:4318", "Sugar", "sweet", [387, 0, 99.98, 0], 5, "chini"),
  f("cnf:4294", "Honey", "sweet", [304, 0.3, 82.4, 0], 10, "modhu"),
];
