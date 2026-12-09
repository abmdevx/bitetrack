import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, Text, View } from "react-native";

import { MEAL_TYPE_META } from "@/constants/meals";
import { radius } from "@/constants/theme";
import { MealType } from "@/types/meal";

type CategoryBadgeProps = {
  type: MealType;
  size?: "sm" | "md";
};

export default function CategoryBadge({ type, size = "md" }: CategoryBadgeProps) {
  const meta = MEAL_TYPE_META[type];
  const small = size === "sm";

  return (
    <View
      style={[
        styles.badge,
        { backgroundColor: meta.tint },
        small && styles.badgeSmall,
      ]}
    >
      <Ionicons name={meta.icon} size={small ? 12 : 15} color={meta.fg} />
      <Text style={[styles.text, { color: meta.fg }, small && styles.textSmall]}>
        {type}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    gap: 6,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: radius.pill,
  },
  badgeSmall: {
    paddingVertical: 3,
    paddingHorizontal: 8,
    gap: 4,
  },
  text: {
    fontSize: 14,
    fontWeight: "700",
  },
  textSmall: {
    fontSize: 12,
  },
});
