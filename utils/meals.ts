import { MEAL_TYPES } from "@/constants/meals";
import { Meal, MealType } from "@/types/meal";
import { addDays, formatDayHeading, todayISO } from "@/utils/date";

export type MealSection = { date: string; title: string; data: Meal[] };

/** Newest first, by date then time. */
export function sortMeals(meals: Meal[]): Meal[] {
  return [...meals].sort((a, b) =>
    `${b.date} ${b.time}`.localeCompare(`${a.date} ${a.time}`),
  );
}

/** Expects `meals` to already be sorted. */
export function groupMealsByDate(meals: Meal[]): MealSection[] {
  const sections: MealSection[] = [];
  for (const meal of meals) {
    const last = sections[sections.length - 1];
    if (last && last.date === meal.date) {
      last.data.push(meal);
    } else {
      sections.push({
        date: meal.date,
        title: formatDayHeading(meal.date),
        data: [meal],
      });
    }
  }
  return sections;
}

export function matchesQuery(meal: Meal, query: string): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  return [meal.name, meal.notes ?? "", meal.type].some((field) =>
    field.toLowerCase().includes(q),
  );
}

export function countByType(meals: Meal[]): Record<MealType, number> {
  const counts = Object.fromEntries(MEAL_TYPES.map((t) => [t, 0])) as Record<
    MealType,
    number
  >;
  for (const meal of meals) counts[meal.type] += 1;
  return counts;
}

/** Consecutive days with at least one meal, ending today (or yesterday). */
export function getStreak(meals: Meal[]): number {
  const days = new Set(meals.map((m) => m.date));
  let cursor = todayISO();
  if (!days.has(cursor)) cursor = addDays(cursor, -1);

  let streak = 0;
  while (days.has(cursor)) {
    streak += 1;
    cursor = addDays(cursor, -1);
  }
  return streak;
}

export function countMealsSince(meals: Meal[], daysBack: number): number {
  const from = addDays(todayISO(), -(daysBack - 1));
  return meals.filter((m) => m.date >= from).length;
}
