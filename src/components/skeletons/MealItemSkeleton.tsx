import { StyleSheet, View } from "react-native";

import { Skeleton } from "@/components/Skeleton";
import { radius, type ThemeTokens } from "@/config/theme";
import { useTheme } from "@/hooks";

/** Matches the layout of `MealItem`. */
export function MealItemSkeleton() {
  const theme = useTheme();
  const styles = createStyles(theme);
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

const createStyles = (theme: ThemeTokens) => StyleSheet.create({
  item: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    padding: 10,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: theme.colors.line,
    backgroundColor: theme.colors.surface,
    marginBottom: 10,
  },
  lines: {
    flex: 1,
    gap: 10,
  },
});
