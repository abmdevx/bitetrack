import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { useState } from "react";
import { ImageStyle, StyleProp, StyleSheet, View, ViewStyle } from "react-native";

import { MEAL_TYPE_META } from "@/constants/meals";
import { MealType } from "@/types/meal";

type FoodImageProps = {
  uri?: string;
  type: MealType;
  style?: StyleProp<ViewStyle>;
  iconSize?: number;
};

/**
 * Food photo with a graceful fallback: when there is no image (or it fails to
 * load) a category-coloured placeholder with an icon is shown instead.
 */
export default function FoodImage({ uri, type, style, iconSize = 28 }: FoodImageProps) {
  const [failedUri, setFailedUri] = useState<string | undefined>();
  const meta = MEAL_TYPE_META[type];

  if (!uri || failedUri === uri) {
    return (
      <View style={[styles.fallback, { backgroundColor: meta.tint }, style]}>
        <Ionicons name={meta.icon} size={iconSize} color={meta.fg} />
      </View>
    );
  }

  return (
    <Image
      source={{ uri }}
      style={[{ backgroundColor: meta.tint }, style as StyleProp<ImageStyle>]}
      contentFit="cover"
      transition={250}
      onError={() => setFailedUri(uri)}
      accessibilityIgnoresInvertColors
    />
  );
}

const styles = StyleSheet.create({
  fallback: {
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
});
