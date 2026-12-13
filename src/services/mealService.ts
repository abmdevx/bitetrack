import { supabase } from "@/config/supabase";
import { fromDatabaseError } from "@/services/supabaseErrors";
import type { Meal, MealInput, MealType } from "@/types/meal";
import { asyncHandler } from "@/utils/asyncHandler";

/** A row of the `meals` table, as Supabase returns it. */
type MealRow = {
  id: string;
  name: string;
  type: MealType;
  eaten_on: string; // "2026-12-10"
  eaten_at: string; // "08:15:00"
  notes: string | null;
};

const COLUMNS = "id, name, type, eaten_on, eaten_at, notes";

/** Database row -> the Meal shape the app uses. */
export function rowToMeal(row: MealRow): Meal {
  return {
    id: row.id,
    name: row.name,
    type: row.type,
    date: row.eaten_on,
    time: row.eaten_at.slice(0, 5), // Postgres returns "08:15:00", the app uses "08:15"
    notes: row.notes ?? undefined,
  };
}

/** App input -> the columns to write. `user_id` is filled in by the database. */
export function mealToRow(input: MealInput) {
  return {
    name: input.name.trim(),
    type: input.type,
    eaten_on: input.date,
    eaten_at: input.time,
    notes: input.notes?.trim() || null,
  };
}

/** All of the signed-in user's meals, newest first. */
export const listMeals = asyncHandler(async (): Promise<Meal[]> => {
  const { data, error } = await supabase
    .from("meals")
    .select(COLUMNS)
    .order("eaten_on", { ascending: false })
    .order("eaten_at", { ascending: false });
  if (error) throw fromDatabaseError(error);

  return (data as MealRow[]).map(rowToMeal);
});

export const createMeal = asyncHandler(async (input: MealInput): Promise<Meal> => {
  const { data, error } = await supabase
    .from("meals")
    .insert(mealToRow(input))
    .select(COLUMNS)
    .single();
  if (error) throw fromDatabaseError(error);

  return rowToMeal(data as MealRow);
});

export const updateMeal = asyncHandler(async (id: string, input: MealInput): Promise<Meal> => {
  const { data, error } = await supabase
    .from("meals")
    .update(mealToRow(input))
    .eq("id", id)
    .select(COLUMNS)
    .single();
  if (error) throw fromDatabaseError(error);

  return rowToMeal(data as MealRow);
});

export const deleteMeal = asyncHandler(async (id: string) => {
  const { error } = await supabase.from("meals").delete().eq("id", id);
  if (error) throw fromDatabaseError(error);
});