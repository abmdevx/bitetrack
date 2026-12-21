import { Ionicons } from "@expo/vector-icons";

import type { ThemeColors } from "@/config/theme";
import { MealType } from "@/types/meal";

export const MEAL_TYPES: MealType[] = ["Breakfast", "Lunch", "Dinner", "Snack"];

/** The three meals that make up a "complete" day on the dashboard. */
export const MAIN_MEAL_TYPES: MealType[] = ["Breakfast", "Lunch", "Dinner"];

type IconName = keyof typeof Ionicons.glyphMap;

export function getMealTypeMeta(colors: ThemeColors): Record<
  MealType,
  { icon: IconName; tint: string; fg: string }
> {
  return {
    Breakfast: { icon: "cafe-outline", tint: colors.orangeTint, fg: colors.orangeDark },
    Lunch: { icon: "restaurant-outline", tint: colors.sageTint, fg: colors.sageDark },
    Dinner: {
      icon: "moon-outline",
      tint: colors.creamDeep,
      fg: colors.orangeDark,
    },
    Snack: { icon: "nutrition-outline", tint: colors.creamDeep, fg: colors.inkSoft },
  };
}
