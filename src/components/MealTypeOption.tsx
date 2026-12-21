import { Ionicons } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { getMealTypeMeta } from "@/config/meals";
import { radius } from "@/config/theme";
import { useTheme } from "@/hooks";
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
  const { colors } = useTheme();
  const meta = getMealTypeMeta(colors)[label];

  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={({ pressed }) => [
        styles.container,
        {
          borderColor: selected ? colors.sageDark : colors.line,
          backgroundColor: selected ? colors.sageWash : colors.surface,
        },
        pressed && { opacity: 0.85 },
      ]}
    >
      <View style={[styles.iconWrap, { backgroundColor: meta.tint }]}>
        <Ionicons name={meta.icon} size={18} color={meta.fg} />
      </View>

      <Text style={[styles.label, { color: selected ? colors.sageDeep : colors.inkSoft }]}>
        {label}
      </Text>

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
  },
});
