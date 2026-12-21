import { Ionicons } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { radius, type ThemeTokens } from "@/config/theme";
import { useTheme } from "@/hooks";

type PickerFieldProps = {
  label: string;
  value: string;
  icon: keyof typeof Ionicons.glyphMap;
  onPress: () => void;
};

/** Looks like an input, opens a picker sheet when tapped. */
export default function PickerField({ label, value, icon, onPress }: PickerFieldProps) {
  const theme = useTheme();
  const { colors } = theme;
  const styles = createStyles(theme);
  return (
    <View style={styles.wrapper}>
      <Text style={styles.label}>{label}</Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${label}: ${value}`}
        onPress={onPress}
        style={({ pressed }) => [
          styles.field,
          pressed && { backgroundColor: colors.creamDeep },
        ]}
      >
        <Ionicons name={icon} size={20} color={colors.sageDark} />
        <Text style={styles.value} numberOfLines={1}>
          {value}
        </Text>
        <Ionicons name="chevron-down" size={16} color={colors.muted} />
      </Pressable>
    </View>
  );
}

const createStyles = (theme: ThemeTokens) => StyleSheet.create({
  wrapper: {
    flex: 1,
    gap: 8,
  },
  label: {
    fontSize: 14,
    fontWeight: "700",
    color: theme.colors.ink,
  },
  field: {
    height: 54,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 14,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: theme.colors.line,
    backgroundColor: theme.colors.surface,
  },
  value: {
    flex: 1,
    fontSize: 15,
    fontWeight: "600",
    color: theme.colors.ink,
  },
});
