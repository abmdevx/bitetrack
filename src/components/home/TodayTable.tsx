import { Ionicons } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text, View } from "react-native";

import FoodImage from "@/components/FoodImage";
import { MEAL_TYPES } from "@/config/meals";
import { radius, type ThemeTokens } from "@/config/theme";
import { useTheme } from "@/hooks";
import { Meal, MealType } from "@/types/meal";
import { formatTime } from "@/utils/date";

type TodayTableProps = {
  /** Meals logged today. */
  meals: Meal[];
  /** Called with the tapped slot; `meal` is the latest meal logged for it, if any. */
  onSlotPress: (type: MealType, meal?: Meal) => void;
};

/**
 * Four plates, one per meal category. A logged slot shows the food photo,
 * an empty slot is a dashed plate inviting you to add one.
 */
export default function TodayTable({ meals, onSlotPress }: TodayTableProps) {
  const theme = useTheme();
  const { colors } = theme;
  const styles = createStyles(theme);
  return (
    <View style={styles.row}>
      {MEAL_TYPES.map((type) => {
        const entries = meals.filter((m) => m.type === type);
        const latest = entries[0];

        return (
          <Pressable
            key={type}
            accessibilityRole="button"
            accessibilityLabel={latest ? `${type}: ${latest.name}` : `Add ${type}`}
            onPress={() => onSlotPress(type, latest)}
            style={({ pressed }) => [styles.slot, pressed && { opacity: 0.8 }]}
          >
            {latest ? (
              <View style={styles.ring}>
                <FoodImage uri={latest.imageUri} type={type} style={styles.plate} iconSize={24} />
                {entries.length > 1 && (
                  <View style={styles.count}>
                    <Text style={styles.countText}>{entries.length}</Text>
                  </View>
                )}
              </View>
            ) : (
              <View style={[styles.plate, styles.emptyPlate]}>
                <Ionicons name="add" size={26} color={colors.orange} />
              </View>
            )}

            <Text style={styles.type}>{type}</Text>
            <Text style={styles.sub} numberOfLines={1}>
              {latest ? formatTime(latest.time) : "Add"}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const createStyles = (theme: ThemeTokens) => StyleSheet.create({
  row: {
    flexDirection: "row",
    gap: 10,
  },
  slot: {
    flex: 1,
    alignItems: "center",
    gap: 2,
  },
  ring: {
    width: "100%",
    maxWidth: 84,
    aspectRatio: 1,
    borderRadius: radius.pill,
    borderWidth: 2,
    borderColor: theme.colors.sageDark,
    padding: 3,
    marginBottom: 8,
  },
  plate: {
    width: "100%",
    aspectRatio: 1,
    borderRadius: radius.pill,
    overflow: "hidden",
  },
  emptyPlate: {
    maxWidth: 84,
    borderWidth: 1.5,
    borderStyle: "dashed",
    borderColor: theme.colors.sage,
    backgroundColor: theme.colors.sageWash,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  count: {
    position: "absolute",
    top: -4,
    right: -4,
    minWidth: 20,
    height: 20,
    borderRadius: 10,
    paddingHorizontal: 5,
    backgroundColor: theme.colors.orange,
    alignItems: "center",
    justifyContent: "center",
  },
  countText: {
    fontSize: 11,
    fontWeight: "800",
    color: theme.colors.white,
  },
  type: {
    fontSize: 13,
    fontWeight: "700",
    color: theme.colors.ink,
  },
  sub: {
    fontSize: 12,
    color: theme.colors.muted,
  },
});
