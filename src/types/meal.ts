export type MealType = "Breakfast" | "Lunch" | "Dinner" | "Snack";

export interface Meal {
  id: string;
  name: string;
  type: MealType;
  /** Local calendar date, `YYYY-MM-DD`. */
  date: string;
  /** Local time of day in 24h format, `HH:mm`. */
  time: string;
  /** Local file URI, remote URL or undefined (a placeholder is shown). */
  imageUri?: string;
  notes?: string;
}

export type MealInput = Omit<Meal, "id">;
