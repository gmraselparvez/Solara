/**
 * SALORA Calorie Calculator.
 *
 * Pure functions with no framework dependencies so the web app, admin dashboard
 * and future mobile app all share one implementation. Every number that a
 * business owner might want to tune comes in through `CalculatorConfig`, which is
 * stored in site settings and edited from the dashboard.
 */

export type Sex = "female" | "male";
export type GoalKey = "lose" | "maintain" | "gain";

export interface ActivityLevel {
  label: string;
  factor: number;
}

export interface GoalSetting {
  key: GoalKey;
  label: string;
  /** Fractional change to maintenance calories, e.g. -0.2 for a 20% deficit. */
  adjustment: number;
}

export interface CalculatorConfig {
  /** Share of the day covered by SALORA's meals, e.g. 0.65. */
  mealShare: number;
  mealsPerDay: number;
  minAge: number;
  maxAge: number;
  floorKcal: Record<Sex, number>;
  goals: GoalSetting[];
  activityLevels: ActivityLevel[];
  /** Per-meal kcal above which an "extra portion" add-on is suggested. */
  extraPortionThreshold: number;
}

export interface CalculatorInput {
  sex: Sex;
  age: number;
  heightCm: number;
  weightKg: number;
  activityFactor: number;
  goal: GoalKey;
  /** True if the person reported pregnancy, breastfeeding or a medical condition. */
  hasMedicalFlag: boolean;
}

export interface OptionLike {
  slug: string;
  kcalPerMeal: number;
}

export interface CalculatorResult<TOption extends OptionLike> {
  restingKcal: number;
  burnKcal: number;
  targetKcal: number;
  /** True when the safety floor raised the target. */
  floored: boolean;
  mealsKcal: number;
  perMealKcal: number;
  remainderKcal: number;
  option: TOption | null;
  needsExtraPortion: boolean;
  /** True when the person should speak to the dietitian before subscribing. */
  needsReferral: boolean;
}

/** Mifflin-St Jeor resting energy expenditure. */
export function restingEnergy({ sex, age, heightCm, weightKg }: Pick<CalculatorInput, "sex" | "age" | "heightCm" | "weightKg">): number {
  const base = 10 * weightKg + 6.25 * heightCm - 5 * age;
  return sex === "male" ? base + 5 : base - 161;
}

/** Pick the option whose per-meal calories are closest to the target. */
export function nearestOption<TOption extends OptionLike>(options: readonly TOption[], perMealKcal: number): TOption | null {
  let best: TOption | null = null;
  for (const option of options) {
    if (!best || Math.abs(option.kcalPerMeal - perMealKcal) < Math.abs(best.kcalPerMeal - perMealKcal)) {
      best = option;
    }
  }
  return best;
}

export function calculate<TOption extends OptionLike>(
  input: CalculatorInput,
  config: CalculatorConfig,
  options: readonly TOption[],
): CalculatorResult<TOption> {
  const restingKcal = restingEnergy(input);
  const burnKcal = restingKcal * input.activityFactor;
  const adjustment = config.goals.find((g) => g.key === input.goal)?.adjustment ?? 0;
  const rawTarget = burnKcal * (1 + adjustment);
  const floor = config.floorKcal[input.sex];
  const targetKcal = Math.max(floor, rawTarget);
  const mealsKcal = targetKcal * config.mealShare;
  const perMealKcal = mealsKcal / config.mealsPerDay;

  return {
    restingKcal: Math.round(restingKcal),
    burnKcal: Math.round(burnKcal),
    targetKcal: Math.round(targetKcal),
    floored: rawTarget < floor,
    mealsKcal: Math.round(mealsKcal),
    perMealKcal: Math.round(perMealKcal),
    remainderKcal: Math.round(targetKcal - mealsKcal),
    option: nearestOption(options, perMealKcal),
    needsExtraPortion: perMealKcal > config.extraPortionThreshold,
    needsReferral: input.hasMedicalFlag || input.age < config.minAge || input.age > config.maxAge,
  };
}
