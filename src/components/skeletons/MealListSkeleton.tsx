import { View } from "react-native";

import { MealItemSkeleton } from "@/components/skeletons/MealItemSkeleton";

export function MealListSkeleton({ count = 4 }: { count?: number }) {
  return (
    <View accessibilityLabel="Loading meals">
      {Array.from({ length: count }, (_, i) => (
        <MealItemSkeleton key={i} />
      ))}
    </View>
  );
}
