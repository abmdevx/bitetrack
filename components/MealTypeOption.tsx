import { Ionicons } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { MEAL_TYPE_META } from "@/constants/meals";
import { colors, radius } from "@/constants/theme";
import { MealType } from "@/types/meal";

type MealTypeOptionProps = {
  label: MealType;
  selected: boolean;
  onPress: () => void;
};

/** A selectable meal category tile used in the Add / Edit form. */
export default function MealTypeOption({
  label,
  selected,
  onPress,
}: MealTypeOptionProps) {
  const meta = MEAL_TYPE_META[label];

  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={({ pressed }) => [
        styles.container,
        selected && styles.selected,
        pressed && { opacity: 0.85 },
      ]}
    >
      <View style={[styles.iconWrap, { backgroundColor: meta.tint }]}>
        <Ionicons name={meta.icon} size={18} color={meta.fg} />
      </View>

      <Text style={[styles.label, selected && styles.labelSelected]}>{label}</Text>

      {selected && (
        <Ionicons name="checkmark-circle" size={20} color={colors.sageDark} />
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flexBasis: "48%",
    flexGrow: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 10,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: colors.line,
    backgroundColor: colors.surface,
  },
  selected: {
    borderColor: colors.sageDark,
    backgroundColor: colors.sageWash,
  },
  iconWrap: {
    width: 34,
    height: 34,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  label: {
    flex: 1,
    fontSize: 15,
    fontWeight: "600",
    color: colors.inkSoft,
  },
  labelSelected: {
    color: colors.sageDeep,
  },
});
