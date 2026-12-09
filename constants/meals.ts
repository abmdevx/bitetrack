import { Ionicons } from "@expo/vector-icons";

import { colors } from "@/constants/theme";
import { MealType } from "@/types/meal";

export const MEAL_TYPES: MealType[] = ["Breakfast", "Lunch", "Dinner", "Snack"];

/** The three meals that make up a "complete" day on the dashboard. */
export const MAIN_MEAL_TYPES: MealType[] = ["Breakfast", "Lunch", "Dinner"];

type IconName = keyof typeof Ionicons.glyphMap;

export const MEAL_TYPE_META: Record<
  MealType,
  { icon: IconName; tint: string; fg: string }
> = {
  Breakfast: { icon: "cafe-outline", tint: colors.orangeTint, fg: colors.orangeDark },
  Lunch: { icon: "restaurant-outline", tint: colors.sageTint, fg: colors.sageDark },
  Dinner: { icon: "moon-outline", tint: "#EADFC9", fg: "#7A5E2E" },
  Snack: { icon: "nutrition-outline", tint: "#E9E5DA", fg: colors.inkSoft },
};
