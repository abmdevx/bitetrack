import { useEffect, useState } from "react";
import { Animated, Platform, StyleProp, StyleSheet, View, ViewStyle } from "react-native";

import { colors, radius } from "@/constants/theme";

type SkeletonProps = {
  width?: number | `${number}%`;
  height?: number;
  borderRadius?: number;
  style?: StyleProp<ViewStyle>;
};

/** Pulsing placeholder block shown while content loads. */
export function Skeleton({ width = "100%", height = 16, borderRadius = 8, style }: SkeletonProps) {
  const [pulse] = useState(() => new Animated.Value(0.45));

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1, duration: 700, useNativeDriver: Platform.OS !== "web" }),
        Animated.timing(pulse, { toValue: 0.45, duration: 700, useNativeDriver: Platform.OS !== "web" }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [pulse]);

  return (
    <Animated.View
      style={[
        { width, height, borderRadius, backgroundColor: colors.creamDeep, opacity: pulse },
        style,
      ]}
    />
  );
}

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

export function MealListSkeleton({ count = 4 }: { count?: number }) {
  return (
    <View accessibilityLabel="Loading meals">
      {Array.from({ length: count }, (_, i) => (
        <MealItemSkeleton key={i} />
      ))}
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
