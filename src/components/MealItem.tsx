import { Ionicons } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text, View } from "react-native";

import CategoryBadge from "@/components/CategoryBadge";
import FoodImage from "@/components/FoodImage";
import { radius, type ThemeTokens } from "@/config/theme";
import { useTheme } from "@/hooks";
import { MealType } from "@/types/meal";
import { formatShortDate, formatTime } from "@/utils/date";

type MealItemProps = {
  name: string;
  type: MealType;
  notes?: string;
  time?: string;
  /** When provided, the date is shown next to the time (e.g. on Home). */
  date?: string;
  imageUri?: string;
  onPress?: () => void;
  onDelete?: () => void;
};

export default function MealItem({
  name,
  type: mealType,
  notes,
  time,
  date,
  imageUri,
  onPress,
  onDelete,
}: MealItemProps) {
  const theme = useTheme();
  const { colors } = theme;
  const styles = createStyles(theme);
  const when = [date ? formatShortDate(date) : null, time ? formatTime(time) : null]
    .filter(Boolean)
    .join(" at ");

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${name}, ${mealType}`}
      style={({ pressed }) => [styles.container, pressed && styles.pressed]}
      onPress={onPress}
    >
      <FoodImage uri={imageUri} type={mealType} style={styles.thumb} />

      <View style={styles.info}>
        <Text style={styles.name} numberOfLines={1}>
          {name}
        </Text>

        <View style={styles.metaRow}>
          <CategoryBadge type={mealType} size="sm" />
          {!!when && <Text style={styles.when}>{when}</Text>}
        </View>

        {!!notes && (
          <Text style={styles.notes} numberOfLines={1}>
            {notes}
          </Text>
        )}
      </View>

      {onDelete && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Delete ${name}`}
          style={styles.deleteButton}
          onPress={onDelete}
          hitSlop={6}
        >
          <Ionicons name="trash-outline" size={20} color={colors.muted} />
        </Pressable>
      )}
    </Pressable>
  );
}

const createStyles = (theme: ThemeTokens) => StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    backgroundColor: theme.colors.surface,
    padding: 10,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: theme.colors.line,
    marginBottom: 10,
    ...theme.shadow.card,
  },
  pressed: {
    opacity: 0.9,
    transform: [{ scale: 0.99 }],
  },
  thumb: {
    width: 76,
    height: 76,
    borderRadius: radius.md,
  },
  info: {
    flex: 1,
    gap: 6,
  },
  name: {
    ...theme.type.title,
    fontSize: 18,
    lineHeight: 24,
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    flexWrap: "wrap",
  },
  when: {
    fontSize: 13,
    color: theme.colors.muted,
  },
  notes: {
    fontSize: 13,
    color: theme.colors.muted,
  },
  deleteButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 2,
  },
});
