/**
 * Delivery-date rules shared by the website, dashboard and mobile app. They mirror
 * the database functions (dhaka_today, next_delivery_date, is_day_locked), which
 * remain the final authority.
 */

const DHAKA_OFFSET_MS = 6 * 60 * 60 * 1000; // Asia/Dhaka is UTC+6 all year (no DST).

/** ISO date (YYYY-MM-DD) of "now" in Dhaka. */
export function dhakaToday(now: Date = new Date()): string {
  return new Date(now.getTime() + DHAKA_OFFSET_MS).toISOString().slice(0, 10);
}

export function addDays(isoDate: string, days: number): string {
  const d = new Date(`${isoDate}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

/** 0 = Sunday ... 6 = Saturday */
export function weekday(isoDate: string): number {
  return new Date(`${isoDate}T00:00:00Z`).getUTCDay();
}

/** Saturday is SALORA's day off. */
export function nextDeliveryDate(isoDate: string): string {
  return weekday(isoDate) === 6 ? addDays(isoDate, 1) : isoDate;
}

/** Changes lock at <cutoffHour>:00 Dhaka time on the evening before the delivery. */
export function isDayLocked(isoDate: string, cutoffHour: number, now: Date = new Date()): boolean {
  const lockAtUtc = Date.parse(`${addDays(isoDate, -1)}T${String(cutoffHour).padStart(2, "0")}:00:00Z`) - DHAKA_OFFSET_MS;
  return now.getTime() >= lockAtUtc;
}

/** First delivery date a new order can start on. */
export function earliestStartDate(cutoffHour: number, now: Date = new Date()): string {
  let date = nextDeliveryDate(addDays(dhakaToday(now), 1));
  while (isDayLocked(date, cutoffHour, now)) date = nextDeliveryDate(addDays(date, 1));
  return date;
}

export function formatDay(isoDate: string, locale = "en-GB"): string {
  return new Date(`${isoDate}T00:00:00Z`).toLocaleDateString(locale, { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" });
}

/**
 * Which week of the rotating menu (1..weeks) a date falls in, counting from
 * the Sunday the rotation started. Works for dates before the start too.
 */
export function rotationWeek(isoDate: string, rotationStart: string, weeks: number): number {
  const days = Math.round((Date.parse(`${isoDate}T00:00:00Z`) - Date.parse(`${rotationStart}T00:00:00Z`)) / 86_400_000);
  const week = Math.floor(days / 7);
  const n = Math.max(1, Math.round(weeks));
  return (((week % n) + n) % n) + 1;
}
