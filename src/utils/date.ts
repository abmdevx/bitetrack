const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];
const WEEKDAYS = [
  "Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday",
];

export const MONTH_NAMES = MONTHS;

const pad = (n: number) => String(n).padStart(2, "0");

/** `Date` -> `YYYY-MM-DD` using the device's local timezone. */
export function toISODate(d: Date): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/** `YYYY-MM-DD` -> `Date` (local noon, so DST shifts never change the day). */
export function parseISODate(iso: string): Date {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d, 12, 0, 0);
}

export function toLocalDateTime(date: string, time: string): Date {
  const [hours, minutes] = time.split(":").map(Number);
  const localDate = parseISODate(date);
  localDate.setHours(hours, minutes, 0, 0);
  return localDate;
}

export function isFutureDateTime(date: string, time: string, now = new Date()): boolean {
  return toLocalDateTime(date, time).getTime() > now.getTime();
}

export const isISODate = (value: string) => /^\d{4}-\d{2}-\d{2}$/.test(value);

export function todayISO(): string {
  return toISODate(new Date());
}

export function addDays(iso: string, days: number): string {
  const d = parseISODate(iso);
  d.setDate(d.getDate() + days);
  return toISODate(d);
}

/** "Today", "Yesterday" or "Mon, Dec 7" */
export function formatDayHeading(iso: string): string {
  const today = todayISO();
  if (iso === today) return "Today";
  if (iso === addDays(today, -1)) return "Yesterday";
  return formatShortDate(iso, true);
}

/** "Dec 7" or "Mon, Dec 7" */
export function formatShortDate(iso: string, withWeekday = false): string {
  const d = parseISODate(iso);
  const base = `${MONTHS[d.getMonth()].slice(0, 3)} ${d.getDate()}`;
  return withWeekday ? `${WEEKDAYS[d.getDay()].slice(0, 3)}, ${base}` : base;
}

/** "Wednesday, December 9" */
export function formatLongDate(iso: string): string {
  const d = parseISODate(iso);
  return `${WEEKDAYS[d.getDay()]}, ${MONTHS[d.getMonth()]} ${d.getDate()}`;
}

/** "08:15" -> "8:15 AM" */
export function formatTime(time24: string): string {
  const [h, m] = time24.split(":").map(Number);
  const suffix = h >= 12 ? "PM" : "AM";
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${hour12}:${pad(m)} ${suffix}`;
}

export function nowTime(): string {
  const d = new Date();
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function greeting(): string {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 18) return "Good afternoon";
  return "Good evening";
}

export { pad };
