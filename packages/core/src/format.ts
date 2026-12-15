export interface CurrencyConfig {
  /** Shown before the amount, e.g. "Tk". */
  symbol: string;
  /** BCP 47 locale used for digit grouping, e.g. "en-US". */
  locale: string;
}

export function formatMoney(amount: number, currency: CurrencyConfig): string {
  return `${currency.symbol} ${Math.round(amount).toLocaleString(currency.locale)}`;
}

export function formatNumber(value: number, locale = "en-US"): string {
  return Math.round(value).toLocaleString(locale);
}

export const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"] as const;
export type Weekday = (typeof WEEKDAYS)[number];

export const MEALS = ["lunch", "dinner"] as const;
export type Meal = (typeof MEALS)[number];
