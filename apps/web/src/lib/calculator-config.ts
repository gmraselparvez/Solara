import type { CalculatorConfig } from "@salora/core/calculator";
import type { SiteSettings } from "@salora/cms/settings";

/** Turn dashboard calculator settings into the shared calculator config. */
export function toCalculatorConfig(c: SiteSettings["calculator"]): CalculatorConfig {
  return {
    mealShare: c.mealShare ?? 0.65,
    mealsPerDay: c.mealsPerDay ?? 2,
    minAge: c.minAge ?? 18,
    maxAge: c.maxAge ?? 64,
    floorKcal: { female: c.floorFemale ?? 1200, male: c.floorMale ?? 1500 },
    extraPortionThreshold: c.extraPortionThreshold ?? 950,
    goals: c.goals.map((g) => ({ key: g.key as "lose" | "maintain" | "gain", label: g.label, adjustment: g.adjustment ?? 0 })),
    activityLevels: c.activityLevels.map((a) => ({ label: a.label, factor: a.factor ?? 1.2 })),
  };
}
