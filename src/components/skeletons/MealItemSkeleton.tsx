import { StyleSheet, View } from "react-native";

import { Skeleton } from "@/components/Skeleton";
import { colors, radius } from "@/config/theme";

/** Matches the layout of `MealItem`. */
export function MealItemSkeleton() {
  return (
    <View style={styles.item}>
      <Skeleton width={76} height={76} borderRadius={radius.md} />
      <View style={styles.lines}>
        <Skeleton width="60%" height={18} />
        <Skeleton width="38%" height={14} />
        <Skeleton width="75%" height={12} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  item: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    padding: 10,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surface,
    marginBottom: 10,
  },
  lines: {
    flex: 1,
    gap: 10,
  },
});
