export type MealType = "Breakfast" | "Lunch" | "Dinner" | "Snack";

export interface Meal {
  id: string;
  name: string;
  type: MealType;
  /** Local calendar date, `YYYY-MM-DD`. */
  date: string;
  /** Local time of day in 24h format, `HH:mm`. */
  time: string;
  /** Local file URI or signed URL used to display the photo. */
  imageUri?: string;
  /** Private Supabase Storage path; never use this as an image URL directly. */
  imagePath?: string;
  notes?: string;
}

export type MealInput = Omit<Meal, "id" | "imagePath">;
